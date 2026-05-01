"use client";

import type { GuidancePrompt } from "@/lib/pathlight/types";
import type { PreviewMode, PreviewSource } from "@/lib/store/uiStore";
import { HudPanel, MetricRow } from "./tactical-ui";

export function resolvePreviewCopy(
  source: string,
  mode: string,
  prompt: GuidancePrompt | null,
) {
  if (!prompt) {
    return {
      title: "Assistive output idle",
      primary: "Start a journey to preview guidance prompts.",
      secondary: "Pathlight will surface route cues, landmarks, and hazard warnings here.",
    };
  }
  if (source === "audio") {
    return {
      title: "Audio prompt",
      primary: prompt.shortCue,
      secondary: `${prompt.landmark} ${prompt.safetyNote}`,
    };
  }
  if (source === "landmarks") {
    return {
      title: "Landmark cue",
      primary: prompt.landmark,
      secondary: `${prompt.primary} ${prompt.reason}`,
    };
  }
  if (source === "hazards") {
    return {
      title: "Hazard focus",
      primary: prompt.safetyNote,
      secondary: `${prompt.primary} ${prompt.reason}`,
    };
  }
  return {
    title: mode === "low-vision" ? "Low-vision route glow" : "Confidence-first output",
    primary: prompt.primary,
    secondary: `${prompt.clockHint} - ${prompt.distanceLabel}. ${prompt.reason}`,
  };
}

export function SensorFeedViewport({
  prompt,
  previewSource,
  previewMode,
}: {
  prompt: GuidancePrompt | null;
  previewSource: PreviewSource;
  previewMode: PreviewMode;
}) {
  const copy = resolvePreviewCopy(previewSource, previewMode, prompt);

  return (
    <HudPanel
      title="Assistive output"
      subtitle="Prompt preview and next cue"
      storageKey="pathlight:panel:assistive"
      dataTour="sensor-feed"
    >
      <div className="rounded-md border border-white/10 bg-black/35 p-3">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--brand-orange)]">
          {copy.title}
        </p>
        <p className="mt-2 text-sm leading-6 text-white">{copy.primary}</p>
        <p className="mt-2 text-xs leading-5 text-[var(--hud-muted)]">{copy.secondary}</p>
      </div>
      <div className="mt-3">
        <MetricRow label="Output mode" value={prompt?.previewLabel ?? "Idle"} />
        <MetricRow label="Next cue" value={prompt?.clockHint ?? "Standby"} />
        <MetricRow label="Reasoning" value={prompt ? "Accessibility-aware" : "Standby"} />
      </div>
    </HudPanel>
  );
}
