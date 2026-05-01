"use client";

import { useEffect, useRef } from "react";
import { getProfileById } from "@/lib/pathlight/scenarios";
import { saveLocalRunSnapshot } from "@/lib/pathlight/storage";
import { useOnboardingStore } from "@/lib/store/onboardingStore";
import { useSimStore } from "@/lib/store/simStore";
import { useUiStore } from "@/lib/store/uiStore";
import { TacticalButton } from "@/components/hud/tactical-ui";

const stageCopy = {
  transition: "The guided run is preparing the default terminal journey.",
  "mission-setup": "Pathlight is locking the run to the flagship corridor-closure demo with Blind traveler mode.",
  locate: "The trip begins by anchoring the traveler to the first reliable landmark.",
  plan: "The routing engine is weighing clarity, landmarks, and hazard exposure instead of distance alone.",
  guide: "Guidance is active. Watch Pathlight keep the traveler on a lower-stress route.",
  correct: "A drift event is being corrected with a short landmark-first cue.",
  arrive: "Pathlight has completed the accessible route and is ready to show the proof replay.",
  "replay-intro": "Replay mode is open so the accessibility evidence can be scrubbed and compared.",
  "replay-demo": "The comparison replay can switch between baseline, Pathlight, and overlay.",
  "save-handoff": "A local run report is being saved so the evidence can be exported.",
  ready: "Demo setup is complete. Manual orbit controls are now available.",
};

export function GuidedRunDirector() {
  const status = useOnboardingStore((state) => state.status);
  const guidedRunStage = useOnboardingStore((state) => state.guidedRunStage);
  const setStatus = useOnboardingStore((state) => state.setStatus);
  const setGuidedRunStage = useOnboardingStore((state) => state.setGuidedRunStage);
  const setAllowOrbitControls = useOnboardingStore((state) => state.setAllowOrbitControls);
  const completeChecklistItem = useOnboardingStore((state) => state.completeChecklistItem);
  const skip = useOnboardingStore((state) => state.skip);
  const live = useSimStore((state) => state.live);
  const scenario = useSimStore((state) => state.scenario);
  const replaySamples = useSimStore((state) => state.replaySamples);
  const comparison = useSimStore((state) => state.comparison);
  const savedRef = useRef(false);
  const startedRef = useRef(false);

  useEffect(() => {
    if (status === "welcome" || status === "tour") {
      startedRef.current = false;
      savedRef.current = false;
    }
  }, [status]);

  useEffect(() => {
    if (status !== "guided-run" || startedRef.current) return;
    startedRef.current = true;
    const ui = useUiStore.getState();
    ui.setSelectedScenarioId("crosswind-chase");
    ui.setSelectedProfileId("blind-landmark");
    ui.setPresentationMode("judge");
    ui.setCameraMode("traveler-follow");
    ui.setReplayIndex(0);
    ui.setReplayMode(false);
    ui.setReplayPlaying(false);
    const sim = useSimStore.getState();
    sim.prepareRun(getProfileById("blind-landmark"), "crosswind-chase");
    sim.clearReplaySamples();
    const firstSample = useSimStore.getState().plannedRunSamples[0];
    if (firstSample) {
      sim.setLive(firstSample);
      sim.pushReplaySample(firstSample);
    }
    ui.setLiveRunState("running");
    setGuidedRunStage("mission-setup");
    completeChecklistItem("watchGuidedJourney");
  }, [completeChecklistItem, setGuidedRunStage, status]);

  useEffect(() => {
    if (status !== "guided-run") return;
    if (live.phase === "LOCATE") setGuidedRunStage("locate");
    if (live.phase === "PLAN") setGuidedRunStage("plan");
    if (live.phase === "GUIDE") setGuidedRunStage("guide");
    if (live.phase === "CORRECT") setGuidedRunStage("correct");
    if (live.phase === "ARRIVE") {
      setGuidedRunStage("arrive");
      setStatus("replay-debrief");
      const ui = useUiStore.getState();
      ui.setReplayMode(true);
      ui.setReplayDataSource("session");
      ui.setReplayPlaying(true);
      ui.setReplayIndex(0);
      completeChecklistItem("seePathlightArrive");
      completeChecklistItem("openReplay");
    }
  }, [completeChecklistItem, live.phase, setGuidedRunStage, setStatus, status]);

  useEffect(() => {
    if (status !== "replay-debrief" || savedRef.current || replaySamples.length === 0) return;
    savedRef.current = true;
    setGuidedRunStage("save-handoff");
    void saveLocalRunSnapshot({
      scenario,
      state: live,
      replaySamples,
      travelerProfile: "Blind traveler",
      report: comparison?.report ?? null,
    }).then(() => {
      completeChecklistItem("saveFirstRun");
      setGuidedRunStage("ready");
      setAllowOrbitControls(true);
    });
  }, [
    comparison,
    completeChecklistItem,
    live,
    replaySamples,
    scenario,
    setAllowOrbitControls,
    setGuidedRunStage,
    status,
  ]);

  if (status !== "guided-run" && status !== "replay-debrief") return null;

  return (
    <div className="pointer-events-auto fixed bottom-4 left-1/2 z-30 w-[min(92vw,560px)] -translate-x-1/2 rounded-[var(--hud-radius-panel)] border border-[var(--hud-line)] bg-[var(--hud-panel)] p-4 shadow-2xl backdrop-blur">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--brand-orange)]">
            Guided run
          </p>
          <p className="mt-1 text-sm leading-5 text-white">{stageCopy[guidedRunStage]}</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <TacticalButton onClick={skip}>Skip</TacticalButton>
          <TacticalButton
            variant="accent"
            onClick={() => {
              setStatus("completed");
              setGuidedRunStage("ready");
              setAllowOrbitControls(true);
            }}
          >
            Finish
          </TacticalButton>
        </div>
      </div>
    </div>
  );
}
