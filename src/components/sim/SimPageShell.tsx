"use client";

import { useEffect } from "react";
import { REPLAY_SAMPLE_HZ } from "@/lib/pathlight/replay";
import { getProfileById } from "@/lib/pathlight/scenarios";
import { useOnboardingStore } from "@/lib/store/onboardingStore";
import { useSimStore } from "@/lib/store/simStore";
import { useUiStore } from "@/lib/store/uiStore";
import { DockingHud } from "@/components/hud/DockingHud";
import { SimCanvas } from "@/components/scene/SimCanvas";

function resetReplayUi() {
  const ui = useUiStore.getState();
  ui.setReplayMode(false);
  ui.setReplayPlaying(false);
  ui.setReplayIndex(0);
}

export function SimPageShell() {
  const selectedScenarioId = useUiStore((state) => state.selectedScenarioId);
  const selectedProfileId = useUiStore((state) => state.selectedProfileId);
  const liveRunState = useUiStore((state) => state.liveRunState);
  const liveRunRate = useUiStore((state) => state.liveRunRate);
  const replayMode = useUiStore((state) => state.replayMode);
  const replayPlaying = useUiStore((state) => state.replayPlaying);
  const replayDataSource = useUiStore((state) => state.replayDataSource);
  const comparisonView = useUiStore((state) => state.comparisonView);
  const simFrozen = useUiStore((state) => state.simFrozen);
  const prepareRun = useSimStore((state) => state.prepareRun);
  const completeChecklistItem = useOnboardingStore((state) => state.completeChecklistItem);

  useEffect(() => {
    prepareRun(getProfileById(selectedProfileId), selectedScenarioId);
    resetReplayUi();
  }, [prepareRun, selectedProfileId, selectedScenarioId]);

  useEffect(() => {
    if (liveRunState !== "running" || simFrozen) return;

    const interval = window.setInterval(() => {
      const ui = useUiStore.getState();
      const sim = useSimStore.getState();
      const nextIndex = ui.replayIndex + 1;
      const nextSample = sim.plannedRunSamples[nextIndex];

      if (!nextSample) {
        ui.setLiveRunState("stopped");
        ui.setReplayMode(true);
        ui.setReplayPlaying(false);
        completeChecklistItem("seePathlightArrive");
        return;
      }

      sim.setLive(nextSample);
      sim.pushReplaySample(nextSample);
      ui.setReplayIndex(nextIndex);
    }, 1000 / REPLAY_SAMPLE_HZ / liveRunRate);

    return () => window.clearInterval(interval);
  }, [completeChecklistItem, liveRunRate, liveRunState, simFrozen]);

  useEffect(() => {
    if (!replayMode || !replayPlaying || liveRunState === "running") return;

    const interval = window.setInterval(() => {
      const ui = useUiStore.getState();
      const sim = useSimStore.getState();
      const comparison = sim.comparison;
      const length =
        replayDataSource === "session"
          ? sim.replaySamples.length
          : comparisonView === "baseline"
            ? comparison?.baselineReplaySamples.length ?? 0
            : comparison?.pathlightReplaySamples.length ?? 0;
      const nextIndex = ui.replayIndex + 1;

      if (nextIndex >= Math.max(1, length)) {
        ui.setReplayPlaying(false);
        return;
      }

      ui.setReplayIndex(nextIndex);
    }, 1000 / REPLAY_SAMPLE_HZ);

    return () => window.clearInterval(interval);
  }, [comparisonView, liveRunState, replayDataSource, replayMode, replayPlaying]);

  function startJourney() {
    const profile = getProfileById(useUiStore.getState().selectedProfileId);
    const scenarioId = useUiStore.getState().selectedScenarioId;
    prepareRun(profile, scenarioId);
    const firstSample = useSimStore.getState().plannedRunSamples[0];
    const ui = useUiStore.getState();
    const sim = useSimStore.getState();

    if (firstSample) {
      sim.setLive(firstSample);
      sim.clearReplaySamples();
      sim.pushReplaySample(firstSample);
    }

    ui.setReplayIndex(0);
    ui.setReplayMode(false);
    ui.setReplayPlaying(false);
    ui.setLiveRunState("running");
    completeChecklistItem("watchGuidedJourney");
  }

  function pauseJourney() {
    const ui = useUiStore.getState();
    ui.setLiveRunState(ui.liveRunState === "paused" ? "running" : "paused");
  }

  function resetJourney() {
    const ui = useUiStore.getState();
    prepareRun(getProfileById(ui.selectedProfileId), ui.selectedScenarioId);
    useSimStore.getState().clearReplaySamples();
    ui.setReplayIndex(0);
    ui.setReplayMode(false);
    ui.setReplayPlaying(false);
    ui.setLiveRunState("stopped");
  }

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[var(--hud-base)]">
      <div className="absolute inset-0">
        <SimCanvas variant="sim" />
      </div>
      <DockingHud onStart={startJourney} onPause={pauseJourney} onReset={resetJourney} />
    </main>
  );
}
