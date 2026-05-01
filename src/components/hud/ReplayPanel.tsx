"use client";

import { useEffect, useMemo, useState } from "react";
import { clampReplayIndex, getReplayLength } from "@/lib/pathlight/replay";
import { getProfileById } from "@/lib/pathlight/scenarios";
import {
  listRunSummaries,
  loadReplay,
  saveLocalRunSnapshot,
  type SavedRunSummary,
} from "@/lib/pathlight/storage";
import { useOnboardingStore } from "@/lib/store/onboardingStore";
import { useSimStore } from "@/lib/store/simStore";
import {
  type ComparisonView,
  type ReplayDataSource,
  useUiStore,
} from "@/lib/store/uiStore";
import { HudPanel, MetricRow, SegmentedControl, TacticalButton } from "./tactical-ui";

function percent(value: number) {
  return `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%`;
}

export function ReplayPanel() {
  const scenario = useSimStore((state) => state.scenario);
  const live = useSimStore((state) => state.live);
  const replaySamples = useSimStore((state) => state.replaySamples);
  const plannedRunSamples = useSimStore((state) => state.plannedRunSamples);
  const comparison = useSimStore((state) => state.comparison);
  const persistStatus = useSimStore((state) => state.persistStatus);
  const persistMessage = useSimStore((state) => state.persistMessage);
  const setReplaySamples = useSimStore((state) => state.setReplaySamples);
  const setPersistStatus = useSimStore((state) => state.setPersistStatus);
  const replayMode = useUiStore((state) => state.replayMode);
  const replayPlaying = useUiStore((state) => state.replayPlaying);
  const replayIndex = useUiStore((state) => state.replayIndex);
  const replayDataSource = useUiStore((state) => state.replayDataSource);
  const comparisonView = useUiStore((state) => state.comparisonView);
  const setReplayMode = useUiStore((state) => state.setReplayMode);
  const setReplayPlaying = useUiStore((state) => state.setReplayPlaying);
  const setReplayIndex = useUiStore((state) => state.setReplayIndex);
  const setReplayDataSource = useUiStore((state) => state.setReplayDataSource);
  const setComparisonView = useUiStore((state) => state.setComparisonView);
  const selectedProfileId = useUiStore((state) => state.selectedProfileId);
  const completeChecklistItem = useOnboardingStore((state) => state.completeChecklistItem);
  const [savedRuns, setSavedRuns] = useState<SavedRunSummary[]>([]);
  const profile = getProfileById(selectedProfileId);

  const activeReplayLength = useMemo(
    () =>
      getReplayLength({
        sessionReplaySamples: replaySamples,
        baselineReplaySamples: comparison?.baselineReplaySamples ?? [],
        pathlightReplaySamples: comparison?.pathlightReplaySamples ?? [],
        replayDataSource,
        comparisonView,
      }),
    [comparison, comparisonView, replayDataSource, replaySamples],
  );

  useEffect(() => {
    setSavedRuns(listRunSummaries());
  }, [persistStatus]);

  async function handleSave() {
    setPersistStatus("saving", "Saving replay archive locally...");
    try {
      const samples = replaySamples.length > 0 ? replaySamples : plannedRunSamples;
      const summary = await saveLocalRunSnapshot({
        scenario,
        state: live,
        replaySamples: samples,
        travelerProfile: profile.name,
        report: comparison?.report ?? null,
      });
      setPersistStatus("saved", "Journey saved locally.");
      setSavedRuns(listRunSummaries());
      completeChecklistItem("saveFirstRun");
      return summary;
    } catch (error) {
      setPersistStatus("error", error instanceof Error ? error.message : "Unable to save run.");
      return null;
    }
  }

  async function handleOpen(summary: SavedRunSummary) {
    setPersistStatus("idle", "Opening saved replay...");
    const samples = await loadReplay(summary.id);
    setReplaySamples(samples);
    setReplayDataSource("session");
    setReplayMode(true);
    setReplayPlaying(false);
    setReplayIndex(0);
    completeChecklistItem("openReplay");
  }

  async function handleExport(summary: SavedRunSummary) {
    const samples = await loadReplay(summary.id);
    const blob = new Blob([JSON.stringify({ summary, samples }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `pathlight-${summary.scenarioId}-${summary.id}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function handleExportJudgeSummary() {
    if (!comparison?.report) return;
    const report = comparison.report.accessibility;
    const lines = [
      `Pathlight Judge Summary`,
      `Scenario: ${scenario.name}`,
      `Traveler profile: ${profile.name}`,
      ``,
      `Headline: ${report.headline}`,
      `Verdict: ${report.verdict}`,
      ``,
      `Barrier removed: ${scenario.problemStatement}`,
      `Pathlight response: ${scenario.pathlightAdvantage}`,
      ``,
      `Key proof:`,
      `- Confidence lift: ${Math.round(report.confidenceLiftPercent)}%`,
      `- Drift reduction: ${Math.round(report.driftReductionPercent)}%`,
      `- Hazard reduction: ${Math.round(report.hazardReductionPercent)}%`,
      `- Stress reduction: ${Math.round(report.stressReductionPercent)}%`,
      `- Distance tradeoff: ${Math.round(report.distanceTradeoffPercent)}%`,
      ``,
      `Talking points:`,
      ...report.talkingPoints.map((point) => `- ${point}`),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `pathlight-judge-summary-${scenario.id}.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <HudPanel
      title="Replay"
      subtitle="Session archive and baseline comparison"
      storageKey="pathlight:panel:replay"
      dataTour="replay-panel"
    >
      <div className="grid grid-cols-2 gap-2">
        <TacticalButton onClick={() => setReplayMode(!replayMode)} active={replayMode}>
          {replayMode ? "Live" : "Replay"}
        </TacticalButton>
        <TacticalButton
          onClick={() => setReplayPlaying(!replayPlaying)}
          disabled={!replayMode || activeReplayLength === 0}
        >
          {replayPlaying ? "Pause" : "Play"}
        </TacticalButton>
        <TacticalButton onClick={handleSave} variant="accent">
          Save journey
        </TacticalButton>
        <TacticalButton
          onClick={() => {
            setReplayDataSource("comparison");
            setReplayMode(true);
            setReplayIndex(0);
          }}
        >
          Compare replay
        </TacticalButton>
        <TacticalButton
          onClick={handleExportJudgeSummary}
          disabled={!comparison?.report}
        >
          Judge summary
        </TacticalButton>
      </div>
      <div className="mt-4 grid gap-3">
        <SegmentedControl<ReplayDataSource>
          label="Source"
          value={replayDataSource}
          onChange={(value) => {
            setReplayDataSource(value);
            setReplayIndex(0);
            if (value === "comparison") setReplayMode(true);
          }}
          options={[
            { value: "session", label: "Journey" },
            { value: "comparison", label: "Compare" },
          ]}
        />
        <SegmentedControl<ComparisonView>
          label="Compare view"
          value={comparisonView}
          onChange={(value) => {
            setComparisonView(value);
            setReplayIndex(0);
          }}
          options={[
            { value: "baseline", label: "Baseline" },
            { value: "pathlight", label: "Pathlight" },
            { value: "overlay", label: "Overlay" },
          ]}
        />
      </div>
      <div className="mt-4">
        <input
          className="pathlight-range w-full"
          type="range"
          min={0}
          max={Math.max(0, activeReplayLength - 1)}
          value={clampReplayIndex(replayIndex, activeReplayLength)}
          onChange={(event) => {
            setReplayMode(true);
            setReplayPlaying(false);
            setReplayIndex(Number(event.target.value));
            completeChecklistItem("openReplay");
          }}
        />
        <div className="mt-1 flex justify-between font-mono text-[0.68rem] text-[var(--hud-muted)]">
          <span>{clampReplayIndex(replayIndex, activeReplayLength)}</span>
          <span>{Math.max(0, activeReplayLength - 1)}</span>
        </div>
      </div>
      {comparison ? (
        <div className="mt-3 rounded-md border border-white/10 bg-black/35 p-3">
          <MetricRow label="Outcome" value={comparison.report.summary.outcomeLabel} />
          <MetricRow
            label="Deviation reduction"
            value={`${comparison.report.summary.deviationReduction.toFixed(2)} m`}
          />
          <MetricRow label="Confidence" value={percent(comparison.report.summary.averageConfidence)} />
          <MetricRow label="Reroutes" value={comparison.report.summary.reroutes} />
          <MetricRow label="Correction load" value={comparison.report.summary.corrections} />
          <MetricRow
            label="Accessibility verdict"
            value={comparison.report.accessibility.headline}
            helper={comparison.report.accessibility.verdict}
          />
        </div>
      ) : null}
      <div className="mt-4 rounded-md border border-white/10 bg-black/35 p-3">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.13em] text-white">
            Local storage
          </p>
          <span className="font-mono text-xs text-[var(--hud-muted)]">{savedRuns.length} saved</span>
        </div>
        {persistMessage ? (
          <p className="mt-2 text-xs text-[var(--hud-muted)]">{persistMessage}</p>
        ) : null}
        <div className="mt-3 grid max-h-48 gap-2 overflow-auto pr-1 hud-scrollbar">
          {savedRuns.length === 0 ? (
            <p className="text-xs text-[var(--hud-muted)]">No saved journeys yet.</p>
          ) : (
            savedRuns.map((summary) => (
              <div
                key={summary.id}
                className="rounded-md border border-white/10 bg-white/[0.03] p-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-white">{summary.scenarioName}</p>
                    <p className="font-mono text-[0.65rem] text-[var(--hud-muted)]">
                      {summary.durationSec}s / {summary.replayLength} samples
                    </p>
                    <p className="text-[0.65rem] text-zinc-400">{summary.travelerProfile}</p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      onClick={() => void handleOpen(summary)}
                      className="rounded-md border border-white/10 px-2 py-1 text-[0.65rem] uppercase text-zinc-300"
                    >
                      Open
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleExport(summary)}
                      className="rounded-md border border-white/10 px-2 py-1 text-[0.65rem] uppercase text-zinc-300"
                    >
                      JSON
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </HudPanel>
  );
}
