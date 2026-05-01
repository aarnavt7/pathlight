"use client";

import type { ComparisonReport, JourneyScenario, LiveSimState } from "@/lib/pathlight/types";
import { HudPanel, MetricRow, StatusBadge } from "./tactical-ui";

function percent(value: number) {
  return `${Math.round(value)}%`;
}

export function JudgeSummaryPanel({
  scenario,
  displayed,
  report,
  profileName,
}: {
  scenario: JourneyScenario;
  displayed: LiveSimState;
  report: ComparisonReport | null;
  profileName: string;
}) {
  if (!report) return null;

  const accessibility = report.accessibility;

  return (
    <HudPanel
      title="Judge Summary"
      subtitle="Barrier removal proof for the current scenario"
      storageKey="pathlight:panel:judge-summary"
      className="border-[var(--brand-orange)]/30"
    >
      <div className="rounded-md border border-[var(--brand-orange)]/30 bg-[var(--brand-orange)]/8 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge tone="ok">Accessibility improved</StatusBadge>
          <StatusBadge tone="neutral">{profileName}</StatusBadge>
          <StatusBadge tone="warn">{scenario.name}</StatusBadge>
        </div>
        <p className="mt-3 text-lg font-semibold leading-6 text-white">{accessibility.headline}</p>
        <p className="mt-2 text-sm leading-6 text-zinc-200">{accessibility.verdict}</p>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <div className="rounded-md border border-white/10 bg-black/35 p-3">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[var(--hud-muted)]">
            User problem
          </p>
          <p className="mt-2 text-sm leading-6 text-zinc-200">{scenario.problemStatement}</p>
        </div>
        <div className="rounded-md border border-white/10 bg-black/35 p-3">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[var(--hud-muted)]">
            Pathlight response
          </p>
          <p className="mt-2 text-sm leading-6 text-zinc-200">{scenario.pathlightAdvantage}</p>
        </div>
      </div>

      <div className="mt-4 rounded-md border border-white/10 bg-black/35 p-3">
        <MetricRow label="Confidence lift" value={percent(accessibility.confidenceLiftPercent)} />
        <MetricRow label="Route drift reduction" value={percent(accessibility.driftReductionPercent)} />
        <MetricRow label="Hazard reduction" value={percent(accessibility.hazardReductionPercent)} />
        <MetricRow label="Stress reduction" value={percent(accessibility.stressReductionPercent)} />
        <MetricRow label="Landmark continuity" value={percent(accessibility.landmarkGainPercent)} />
        <MetricRow
          label="Distance tradeoff"
          value={percent(accessibility.distanceTradeoffPercent)}
          helper="Additional distance accepted to improve accessible confidence."
        />
      </div>

      <div className="mt-4 rounded-md border border-white/10 bg-black/35 p-3">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[var(--hud-muted)]">
          Talking points
        </p>
        <div className="mt-2 grid gap-2">
          {accessibility.talkingPoints.map((point) => (
            <p key={point} className="text-sm leading-6 text-zinc-200">
              {point}
            </p>
          ))}
        </div>
      </div>

      <div className="mt-4 text-xs leading-5 text-[var(--hud-muted)]">
        Current cue: {displayed.journey.guidancePrompt.shortCue}
      </div>
    </HudPanel>
  );
}
