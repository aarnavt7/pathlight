import type { LiveSimState, ReplaySample } from "./types";

export const REPLAY_SAMPLE_HZ = 20;

export function clampReplayIndex(index: number, sampleCount: number) {
  if (sampleCount === 0) return 0;
  return Math.min(sampleCount - 1, Math.max(0, index));
}

export function getDisplayedReplayBundle(args: {
  live: LiveSimState;
  sessionReplaySamples: ReplaySample[];
  baselineReplaySamples: ReplaySample[];
  pathlightReplaySamples: ReplaySample[];
  replayMode: boolean;
  replayIndex: number;
  replayDataSource: "session" | "comparison";
  comparisonView: "baseline" | "pathlight" | "overlay";
}) {
  const session =
    !args.replayMode || args.sessionReplaySamples.length === 0
      ? args.live
      : args.sessionReplaySamples[
          clampReplayIndex(args.replayIndex, args.sessionReplaySamples.length)
        ];
  const baseline =
    args.baselineReplaySamples[clampReplayIndex(args.replayIndex, args.baselineReplaySamples.length)] ??
    session;
  const pathlight =
    args.pathlightReplaySamples[
      clampReplayIndex(args.replayIndex, args.pathlightReplaySamples.length)
    ] ?? baseline;

  if (!args.replayMode || args.replayDataSource === "session") {
    return { primary: session, comparison: null, baseline: session, pathlight: null };
  }
  if (args.comparisonView === "baseline") {
    return { primary: baseline, comparison: pathlight, baseline, pathlight };
  }
  return { primary: pathlight, comparison: baseline, baseline, pathlight };
}

export function getReplayLength(args: {
  sessionReplaySamples: ReplaySample[];
  baselineReplaySamples: ReplaySample[];
  pathlightReplaySamples: ReplaySample[];
  replayDataSource: "session" | "comparison";
  comparisonView: "baseline" | "pathlight" | "overlay";
}) {
  if (args.replayDataSource === "session") return args.sessionReplaySamples.length;
  if (args.comparisonView === "baseline") return args.baselineReplaySamples.length;
  return args.pathlightReplaySamples.length;
}
