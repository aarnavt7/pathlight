"use client";

import Link from "next/link";
import { PHASE_LABELS } from "@/lib/pathlight/types";
import { getDisplayedReplayBundle } from "@/lib/pathlight/replay";
import { getProfileById, getScenarioById } from "@/lib/pathlight/scenarios";
import { useSimStore } from "@/lib/store/simStore";
import { useUiStore } from "@/lib/store/uiStore";
import { JudgeSummaryPanel } from "./JudgeSummaryPanel";
import { MetricsPanel } from "./MetricsPanel";
import { ReplayPanel } from "./ReplayPanel";
import { ScenarioPanel } from "./ScenarioPanel";
import { SensorFeedViewport } from "./SensorFeedViewport";
import { HudPanel, MetricRow, StatusBadge } from "./tactical-ui";

function useDisplayedBundle() {
  const live = useSimStore((state) => state.live);
  const replaySamples = useSimStore((state) => state.replaySamples);
  const comparison = useSimStore((state) => state.comparison);
  const replayMode = useUiStore((state) => state.replayMode);
  const replayIndex = useUiStore((state) => state.replayIndex);
  const replayDataSource = useUiStore((state) => state.replayDataSource);
  const comparisonView = useUiStore((state) => state.comparisonView);

  return getDisplayedReplayBundle({
    live,
    sessionReplaySamples: replaySamples,
    baselineReplaySamples: comparison?.baselineReplaySamples ?? [],
    pathlightReplaySamples: comparison?.pathlightReplaySamples ?? [],
    replayMode,
    replayIndex,
    replayDataSource,
    comparisonView,
  });
}

const phaseOrder = ["LOCATE", "PLAN", "GUIDE", "CORRECT", "REROUTE", "ARRIVE"] as const;

export function DockingHud({
  onStart,
  onPause,
  onReset,
}: {
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
}) {
  const displayedBundle = useDisplayedBundle();
  const displayed = displayedBundle.primary;
  const comparison = displayedBundle.comparison;
  const liveRunState = useUiStore((state) => state.liveRunState);
  const replayMode = useUiStore((state) => state.replayMode);
  const replayDataSource = useUiStore((state) => state.replayDataSource);
  const comparisonView = useUiStore((state) => state.comparisonView);
  const previewSource = useUiStore((state) => state.previewSource);
  const previewMode = useUiStore((state) => state.previewMode);
  const presentationMode = useUiStore((state) => state.presentationMode);
  const setPreviewSource = useUiStore((state) => state.setPreviewSource);
  const setPreviewMode = useUiStore((state) => state.setPreviewMode);
  const phaseLabel = PHASE_LABELS[displayed.phase];
  const statusTone = displayed.phase === "ARRIVE" ? "ok" : displayed.phase === "BLOCKED" ? "warn" : "neutral";
  const scenario = getScenarioById(useUiStore((state) => state.selectedScenarioId));
  const profile = getProfileById(useUiStore((state) => state.selectedProfileId));
  const comparisonReport = useSimStore((state) => state.comparison?.report ?? null);
  const judgeMode = presentationMode === "judge";

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col">
      <header
        data-tour="sim-header"
        className="pointer-events-auto flex flex-wrap items-center justify-between gap-3 border-b border-[var(--hud-line)] bg-black/55 px-4 py-3 backdrop-blur"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-sm font-semibold uppercase tracking-[0.2em] text-white">
              Pathlight
            </h1>
            <StatusBadge tone={statusTone}>{phaseLabel}</StatusBadge>
            <StatusBadge tone={liveRunState === "running" ? "ok" : replayMode ? "warn" : "neutral"}>
              {replayMode ? `${replayDataSource} replay` : liveRunState}
            </StatusBadge>
          </div>
          <p className="mt-1 text-xs text-[var(--hud-muted)]">
            Accessible confidence routing for unfamiliar public spaces
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-[var(--hud-muted)]">
          <span>{profile.name}</span>
          <span>{scenario.name}</span>
          <span className="font-mono">{displayed.simTime.toFixed(2)}s</span>
          <span className="font-mono">frame {displayed.frame}</span>
          <Link href="/" className="rounded-md border border-white/10 px-3 py-2 text-white">
            Home
          </Link>
        </div>
      </header>

      <div className={`pointer-events-auto grid flex-1 gap-4 overflow-auto p-4 hud-scrollbar ${judgeMode ? "lg:grid-cols-[minmax(320px,420px)_1fr]" : "lg:grid-cols-[minmax(280px,360px)_1fr_minmax(300px,380px)]"} lg:overflow-hidden`}>
        <aside className="grid content-start gap-4">
          <HudPanel
            title="Trip Guidance"
            subtitle={`${phaseLabel} - confidence-first mobility`}
            storageKey="pathlight:panel:guidance"
            dataTour="guidance-panel"
            className={judgeMode ? "border-[var(--brand-orange)]/30" : ""}
          >
            <div className="rounded-md border border-white/10 bg-black/35 p-3">
              <p className={`${judgeMode ? "text-lg" : "text-sm"} font-semibold text-white`}>
                {displayed.journey.guidancePrompt.title}
              </p>
              <p className={`${judgeMode ? "text-base" : "text-sm"} mt-2 leading-6 text-zinc-200`}>
                {displayed.journey.guidancePrompt.primary}
              </p>
              <p className="mt-2 rounded-md border border-[var(--brand-orange)]/25 bg-[var(--brand-orange)]/8 px-3 py-2 text-sm font-medium text-[var(--brand-orange)]">
                {displayed.journey.guidancePrompt.shortCue}
              </p>
              <p className="mt-2 text-xs leading-5 text-[var(--hud-muted)]">
                {displayed.journey.guidancePrompt.landmark}
              </p>
              <p className="mt-2 text-xs leading-5 text-zinc-400">
                {displayed.journey.guidancePrompt.reason}
              </p>
            </div>
            <div className="mt-3">
              <MetricRow label="Clock hint" value={displayed.journey.guidancePrompt.clockHint} />
              <MetricRow label="Distance cue" value={displayed.journey.guidancePrompt.distanceLabel} />
              <MetricRow
                label="Landmark"
                value={displayed.journey.guidancePrompt.landmark.replace("Use ", "").split(" as ")[0]}
              />
              <MetricRow
                label="Compare view"
                value={comparison ? comparisonView : "single"}
                helper={comparison ? "Blue route is the comparison run." : "Start compare replay to overlay runs."}
              />
            </div>
          </HudPanel>

          <SensorFeedViewport
            prompt={displayed.journey.guidancePrompt}
            previewSource={previewSource}
            previewMode={
              previewMode === "auto" ? displayed.journey.assistiveMode : previewMode
            }
          />

          {!judgeMode ? (
            <HudPanel
              title="Output Controls"
              subtitle="Preview source and assistive rendering mode"
              storageKey="pathlight:panel:preview"
            >
              <div className="grid grid-cols-2 gap-2">
                {(["auto", "audio", "landmarks", "hazards", "route-glow"] as const).map((source) => (
                  <button
                    key={source}
                    type="button"
                    onClick={() => setPreviewSource(source)}
                    className={`rounded-md border px-2 py-2 text-xs font-semibold uppercase tracking-[0.1em] ${
                      previewSource === source
                        ? "border-[var(--brand-orange)] bg-[var(--brand-orange)] text-black"
                        : "border-white/10 bg-white/[0.04] text-zinc-300"
                    }`}
                  >
                    {source}
                  </button>
                ))}
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {(["auto", "blind", "low-vision"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setPreviewMode(mode)}
                    className={`rounded-md border px-2 py-2 text-xs font-semibold uppercase tracking-[0.1em] ${
                      previewMode === mode
                        ? "border-[var(--brand-orange)] bg-[var(--brand-orange)] text-black"
                        : "border-white/10 bg-white/[0.04] text-zinc-300"
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </HudPanel>
          ) : null}
        </aside>

        <section className="hidden items-end justify-center lg:flex">
          <div
            data-tour="controller-pipeline"
            className="mb-4 flex max-w-3xl flex-wrap justify-center gap-2 rounded-[var(--hud-radius-panel)] border border-[var(--hud-line)] bg-black/55 p-2 backdrop-blur"
          >
            {phaseOrder.map((phase) => (
              <div
                key={phase}
                className={`rounded-md border px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] ${
                  displayed.phase === phase
                    ? "border-[var(--brand-orange)] bg-[var(--brand-orange)] text-black"
                    : "border-white/10 bg-white/[0.04] text-zinc-300"
                }`}
              >
                {PHASE_LABELS[phase]}
              </div>
            ))}
          </div>
        </section>

        <aside className="grid content-start gap-4">
          <JudgeSummaryPanel
            scenario={scenario}
            displayed={displayed}
            report={comparisonReport}
            profileName={profile.name}
          />
          <ScenarioPanel onStart={onStart} onPause={onPause} onReset={onReset} />
          <ReplayPanel />
          <MetricsPanel displayed={displayed} />
        </aside>
      </div>
    </div>
  );
}
