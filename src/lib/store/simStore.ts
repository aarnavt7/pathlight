"use client";

import { create } from "zustand";
import {
  buildPathlightComparisonBundle,
  buildPathlightLiveState,
} from "@/lib/pathlight/engine";
import { ACCESSIBILITY_PROFILES, getScenarioById, scenarioPresets } from "@/lib/pathlight/scenarios";
import type { AccessibilityProfile, JourneyScenario, LiveSimState, ReplaySample } from "@/lib/pathlight/types";

const initialScenario = scenarioPresets[0];
const initialSeed = buildPathlightLiveState({
  scenario: initialScenario,
  profile: ACCESSIBILITY_PROFILES.blind,
});
const initialComparison = buildPathlightComparisonBundle({
  scenario: initialScenario,
  profile: ACCESSIBILITY_PROFILES.blind,
});

type ComparisonBundle = ReturnType<typeof buildPathlightComparisonBundle>;

type PersistStatus = "idle" | "saving" | "saved" | "error";

type SimStore = {
  scenario: JourneyScenario;
  live: LiveSimState;
  replaySamples: ReplaySample[];
  plannedRunSamples: ReplaySample[];
  comparison: ComparisonBundle | null;
  persistStatus: PersistStatus;
  persistMessage: string | null;
  setScenarioById(id: string): void;
  resetScenario(id?: string): void;
  prepareRun(profile: AccessibilityProfile, scenarioId?: string): void;
  setLive(live: LiveSimState): void;
  pushReplaySample(sample: ReplaySample): void;
  setReplaySamples(samples: ReplaySample[]): void;
  clearReplaySamples(): void;
  setPersistStatus(status: PersistStatus, message?: string | null): void;
};

export const useSimStore = create<SimStore>((set, get) => ({
  scenario: initialScenario,
  live: initialSeed.live,
  replaySamples: [],
  plannedRunSamples: initialComparison.pathlightReplaySamples,
  comparison: initialComparison,
  persistStatus: "idle",
  persistMessage: null,
  setScenarioById: (id) => {
    const scenario = getScenarioById(id);
    const seed = buildPathlightLiveState({ scenario, profile: ACCESSIBILITY_PROFILES.blind });
    const comparison = buildPathlightComparisonBundle({
      scenario,
      profile: ACCESSIBILITY_PROFILES.blind,
    });

    set({
      scenario,
      live: seed.live,
      replaySamples: [],
      plannedRunSamples: comparison.pathlightReplaySamples,
      comparison,
    });
  },
  resetScenario: (id) => {
    const scenario = getScenarioById(id ?? get().scenario.id);
    const seed = buildPathlightLiveState({ scenario, profile: ACCESSIBILITY_PROFILES.blind });

    set({
      scenario,
      live: seed.live,
      replaySamples: [],
      plannedRunSamples: seed.replaySamples,
      persistStatus: "idle",
      persistMessage: null,
    });
  },
  prepareRun: (profile, scenarioId) => {
    const scenario = getScenarioById(scenarioId ?? get().scenario.id);
    const comparison = buildPathlightComparisonBundle({ scenario, profile });
    const plannedRunSamples = comparison.pathlightReplaySamples;

    set({
      scenario,
      live: plannedRunSamples[0] ?? get().live,
      replaySamples: [],
      plannedRunSamples,
      comparison,
      persistStatus: "idle",
      persistMessage: null,
    });
  },
  setLive: (live) => set({ live }),
  pushReplaySample: (sample) =>
    set((state) => ({ replaySamples: [...state.replaySamples, sample] })),
  setReplaySamples: (replaySamples) =>
    set((state) => ({
      replaySamples,
      live: replaySamples[0] ?? state.live,
    })),
  clearReplaySamples: () => set({ replaySamples: [] }),
  setPersistStatus: (persistStatus, persistMessage = null) =>
    set({ persistStatus, persistMessage }),
}));
