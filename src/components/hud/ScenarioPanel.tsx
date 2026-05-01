"use client";

import { ACCESSIBILITY_PROFILES, scenarioPresets } from "@/lib/pathlight/scenarios";
import { useOnboardingStore } from "@/lib/store/onboardingStore";
import {
  type CameraMode,
  type LiveRunRate,
  useUiStore,
} from "@/lib/store/uiStore";
import { HudPanel, SelectControl, TacticalButton } from "./tactical-ui";

const profileOptions = Object.values(ACCESSIBILITY_PROFILES).map((profile) => ({
  value: profile.id,
  label: profile.name,
}));

const scenarioOptions = scenarioPresets.map((scenario) => ({
  value: scenario.id,
  label: scenario.name,
}));

const cameraOptions: { value: CameraMode; label: string }[] = [
  { value: "traveler-follow", label: "Follow" },
  { value: "route-focus", label: "Route" },
  { value: "manual", label: "Manual" },
];

const rateOptions: { value: string; label: string }[] = [
  { value: "0.5", label: "0.5x" },
  { value: "1", label: "1x" },
  { value: "1.5", label: "1.5x" },
  { value: "2", label: "2x" },
];

export function ScenarioPanel({
  onStart,
  onPause,
  onReset,
}: {
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
}) {
  const selectedScenarioId = useUiStore((state) => state.selectedScenarioId);
  const selectedProfileId = useUiStore((state) => state.selectedProfileId);
  const cameraMode = useUiStore((state) => state.cameraMode);
  const liveRunRate = useUiStore((state) => state.liveRunRate);
  const liveRunState = useUiStore((state) => state.liveRunState);
  const presentationMode = useUiStore((state) => state.presentationMode);
  const setSelectedScenarioId = useUiStore((state) => state.setSelectedScenarioId);
  const setSelectedProfileId = useUiStore((state) => state.setSelectedProfileId);
  const setCameraMode = useUiStore((state) => state.setCameraMode);
  const setLiveRunRate = useUiStore((state) => state.setLiveRunRate);
  const setPresentationMode = useUiStore((state) => state.setPresentationMode);
  const resetOnboarding = useOnboardingStore((state) => state.reset);
  const scenario = scenarioPresets.find((item) => item.id === selectedScenarioId) ?? scenarioPresets[0];

  return (
    <HudPanel
      title="Journey Setup"
      subtitle="Preset, traveler mode, camera, and run controls"
      storageKey="pathlight:panel:scenario"
      dataTour="scenario-panel"
    >
      <div className="grid gap-3">
        <SelectControl
          label="Preset"
          value={selectedScenarioId}
          onChange={setSelectedScenarioId}
          options={scenarioOptions}
        />
        <SelectControl
          label="Traveler mode"
          value={selectedProfileId}
          onChange={setSelectedProfileId}
          options={profileOptions}
        />
        <SelectControl
          label="Camera"
          value={cameraMode}
          onChange={(value) => setCameraMode(value as CameraMode)}
          options={cameraOptions}
        />
        <SelectControl
          label="Live rate"
          value={String(liveRunRate)}
          onChange={(value) => setLiveRunRate(Number(value) as LiveRunRate)}
          options={rateOptions}
        />
      </div>
      <div data-tour="run-controls" className="mt-4 grid grid-cols-3 gap-2">
        <TacticalButton
          onClick={onStart}
          variant="accent"
          active={liveRunState === "running"}
        >
          Start
        </TacticalButton>
        <TacticalButton onClick={onPause}>{liveRunState === "paused" ? "Resume" : "Pause"}</TacticalButton>
        <TacticalButton onClick={onReset}>Reset</TacticalButton>
      </div>
      <div className="mt-4 rounded-md border border-white/10 bg-black/35 p-3 text-xs leading-5 text-[var(--hud-muted)]">
        <p className="font-semibold text-white">Value promise</p>
        <p className="mt-1">{scenario.problemStatement}</p>
        <p className="mt-3 text-zinc-400">{scenario.baselineSummary}</p>
        <p className="mt-2 text-[var(--brand-orange)]">{scenario.pathlightAdvantage}</p>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <TacticalButton
          active={presentationMode === "judge"}
          onClick={() => setPresentationMode("judge")}
        >
          Judge mode
        </TacticalButton>
        <TacticalButton
          active={presentationMode === "standard"}
          onClick={() => setPresentationMode("standard")}
        >
          Full controls
        </TacticalButton>
      </div>
      <div className="mt-3 rounded-md border border-[var(--brand-orange)]/25 bg-[var(--brand-orange)]/8 p-3 text-xs leading-5 text-zinc-200">
        <p className="font-semibold text-white">Competition demo</p>
        <p className="mt-1">
          Use Unexpected corridor closure with Blind traveler for the strongest before/after story.
        </p>
        <div className="mt-3">
          <TacticalButton
            variant="accent"
            onClick={() => {
              setSelectedScenarioId("crosswind-chase");
              setSelectedProfileId("blind-landmark");
              setPresentationMode("judge");
              onStart();
            }}
          >
            Start flagship demo
          </TacticalButton>
        </div>
      </div>
      <button
        type="button"
        onClick={resetOnboarding}
        className="mt-3 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--hud-muted)] hover:text-white"
      >
        Reset onboarding
      </button>
    </HudPanel>
  );
}
