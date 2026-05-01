"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type OnboardingStatus =
  | "idle"
  | "welcome"
  | "tour"
  | "guided-run"
  | "replay-debrief"
  | "completed";

export type GuidedRunStage =
  | "transition"
  | "mission-setup"
  | "locate"
  | "plan"
  | "guide"
  | "correct"
  | "arrive"
  | "replay-intro"
  | "replay-demo"
  | "save-handoff"
  | "ready";

type ChecklistKey =
  | "watchGuidedJourney"
  | "seePathlightArrive"
  | "openReplay"
  | "saveFirstRun"
  | "tryHarderScenario";

type OnboardingStore = {
  status: OnboardingStatus;
  guidedRunStage: GuidedRunStage;
  allowOrbitControls: boolean;
  checklist: Record<ChecklistKey, boolean>;
  setStatus(status: OnboardingStatus): void;
  setGuidedRunStage(stage: GuidedRunStage): void;
  setAllowOrbitControls(allowed: boolean): void;
  completeChecklistItem(item: ChecklistKey): void;
  skip(): void;
  reset(): void;
};

const initialChecklist: Record<ChecklistKey, boolean> = {
  watchGuidedJourney: false,
  seePathlightArrive: false,
  openReplay: false,
  saveFirstRun: false,
  tryHarderScenario: false,
};

export const useOnboardingStore = create<OnboardingStore>()(
  persist(
    (set) => ({
      status: "idle",
      guidedRunStage: "transition",
      allowOrbitControls: false,
      checklist: initialChecklist,
      setStatus: (status) => set({ status }),
      setGuidedRunStage: (guidedRunStage) => set({ guidedRunStage }),
      setAllowOrbitControls: (allowOrbitControls) => set({ allowOrbitControls }),
      completeChecklistItem: (item) =>
        set((state) => ({ checklist: { ...state.checklist, [item]: true } })),
      skip: () => set({ status: "completed", allowOrbitControls: true }),
      reset: () =>
        set({
          status: "welcome",
          guidedRunStage: "transition",
          allowOrbitControls: false,
          checklist: initialChecklist,
        }),
    }),
    {
      name: "pathlight:onboarding:v1",
      partialize: (state) => ({
        status: state.status,
        guidedRunStage: state.guidedRunStage,
        allowOrbitControls: state.allowOrbitControls,
        checklist: state.checklist,
      }),
    },
  ),
);
