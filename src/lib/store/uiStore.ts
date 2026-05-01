"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { scenarioPresets, ACCESSIBILITY_PROFILES } from "@/lib/pathlight/scenarios";
import type { PresentationMode } from "@/lib/pathlight/types";
import { USER_PREFS_KEY } from "@/lib/pathlight/storage";

export type CameraMode = "manual" | "traveler-follow" | "route-focus";
export type PreviewSource = "auto" | "audio" | "landmarks" | "hazards" | "route-glow";
export type PreviewMode = "auto" | "low-vision" | "blind";
export type LiveRunState = "stopped" | "running" | "paused";
export type LiveRunRate = 0.5 | 1 | 1.5 | 2;
export type ReplayDataSource = "session" | "comparison";
export type ComparisonView = "baseline" | "pathlight" | "overlay";

type UiStore = {
  selectedScenarioId: string;
  selectedProfileId: string;
  cameraMode: CameraMode;
  previewSource: PreviewSource;
  previewMode: PreviewMode;
  liveRunState: LiveRunState;
  liveRunRate: LiveRunRate;
  replayMode: boolean;
  replayDataSource: ReplayDataSource;
  comparisonView: ComparisonView;
  replayPlaying: boolean;
  replayIndex: number;
  simFrozen: boolean;
  presentationMode: PresentationMode;
  judgeSummaryOpen: boolean;
  setSelectedScenarioId(id: string): void;
  setSelectedProfileId(id: string): void;
  setCameraMode(mode: CameraMode): void;
  setPreviewSource(source: PreviewSource): void;
  setPreviewMode(mode: PreviewMode): void;
  setLiveRunState(state: LiveRunState): void;
  setLiveRunRate(rate: LiveRunRate): void;
  setReplayMode(enabled: boolean): void;
  setReplayDataSource(source: ReplayDataSource): void;
  setComparisonView(view: ComparisonView): void;
  setReplayPlaying(playing: boolean): void;
  setReplayIndex(index: number): void;
  setSimFrozen(frozen: boolean): void;
  setPresentationMode(mode: PresentationMode): void;
  setJudgeSummaryOpen(open: boolean): void;
};

export const useUiStore = create<UiStore>()(
  persist(
    (set) => ({
      selectedScenarioId: scenarioPresets[0].id,
      selectedProfileId: ACCESSIBILITY_PROFILES.blind.id,
      cameraMode: "traveler-follow",
      previewSource: "auto",
      previewMode: "auto",
      liveRunState: "stopped",
      liveRunRate: 1,
      replayMode: false,
      replayDataSource: "session",
      comparisonView: "overlay",
      replayPlaying: false,
      replayIndex: 0,
      simFrozen: false,
      presentationMode: "judge",
      judgeSummaryOpen: true,
      setSelectedScenarioId: (id) => set({ selectedScenarioId: id }),
      setSelectedProfileId: (id) => set({ selectedProfileId: id }),
      setCameraMode: (cameraMode) => set({ cameraMode }),
      setPreviewSource: (previewSource) => set({ previewSource }),
      setPreviewMode: (previewMode) => set({ previewMode }),
      setLiveRunState: (liveRunState) => set({ liveRunState }),
      setLiveRunRate: (liveRunRate) => set({ liveRunRate }),
      setReplayMode: (replayMode) => set({ replayMode }),
      setReplayDataSource: (replayDataSource) => set({ replayDataSource }),
      setComparisonView: (comparisonView) => set({ comparisonView }),
      setReplayPlaying: (replayPlaying) => set({ replayPlaying }),
      setReplayIndex: (replayIndex) => set({ replayIndex }),
      setSimFrozen: (simFrozen) => set({ simFrozen }),
      setPresentationMode: (presentationMode) => set({ presentationMode }),
      setJudgeSummaryOpen: (judgeSummaryOpen) => set({ judgeSummaryOpen }),
    }),
    {
      name: USER_PREFS_KEY,
      partialize: (state) => ({
        selectedScenarioId: state.selectedScenarioId,
        selectedProfileId: state.selectedProfileId,
        cameraMode: state.cameraMode,
        previewSource: state.previewSource,
        previewMode: state.previewMode,
        liveRunRate: state.liveRunRate,
        replayDataSource: state.replayDataSource,
        comparisonView: state.comparisonView,
        presentationMode: state.presentationMode,
        judgeSummaryOpen: state.judgeSummaryOpen,
      }),
    },
  ),
);
