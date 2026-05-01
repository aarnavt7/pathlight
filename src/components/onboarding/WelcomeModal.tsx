"use client";

import { useState } from "react";
import { ACCESSIBILITY_PROFILES, scenarioPresets } from "@/lib/pathlight/scenarios";
import { useOnboardingStore } from "@/lib/store/onboardingStore";
import { useUiStore } from "@/lib/store/uiStore";
import { SelectControl, TacticalButton } from "@/components/hud/tactical-ui";

const steps = ["Profile", "Preset", "Camera", "Output", "Review"] as const;

export function WelcomeModal() {
  const status = useOnboardingStore((state) => state.status);
  const setStatus = useOnboardingStore((state) => state.setStatus);
  const skip = useOnboardingStore((state) => state.skip);
  const selectedProfileId = useUiStore((state) => state.selectedProfileId);
  const selectedScenarioId = useUiStore((state) => state.selectedScenarioId);
  const cameraMode = useUiStore((state) => state.cameraMode);
  const previewMode = useUiStore((state) => state.previewMode);
  const setSelectedProfileId = useUiStore((state) => state.setSelectedProfileId);
  const setSelectedScenarioId = useUiStore((state) => state.setSelectedScenarioId);
  const setCameraMode = useUiStore((state) => state.setCameraMode);
  const setPreviewMode = useUiStore((state) => state.setPreviewMode);
  const [stepIndex, setStepIndex] = useState(0);

  if (status !== "welcome") return null;

  const step = steps[stepIndex];
  const profileOptions = Object.values(ACCESSIBILITY_PROFILES).map((profile) => ({
    value: profile.id,
    label: profile.name,
  }));
  const scenarioOptions = scenarioPresets.map((scenario) => ({
    value: scenario.id,
    label: scenario.name,
  }));

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 px-4 backdrop-blur">
      <section className="w-full max-w-xl rounded-[var(--hud-radius-panel)] border border-[var(--hud-line)] bg-[var(--hud-panel)] shadow-2xl">
        <header className="border-b border-[var(--hud-line)] p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--brand-orange)]">
            Presentation setup
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Welcome to Pathlight</h2>
          <div className="mt-4 grid grid-cols-5 gap-2">
            {steps.map((item, index) => (
              <div
                key={item}
                className={`h-1 rounded-full ${index <= stepIndex ? "bg-[var(--brand-orange)]" : "bg-white/12"}`}
              />
            ))}
          </div>
        </header>
        <div className="p-5">
          {step === "Profile" ? (
            <SelectControl
              label="Profile"
              value={selectedProfileId}
              onChange={setSelectedProfileId}
              options={profileOptions}
            />
          ) : null}
          {step === "Preset" ? (
            <SelectControl
              label="Preset"
              value={selectedScenarioId}
              onChange={setSelectedScenarioId}
              options={scenarioOptions}
            />
          ) : null}
          {step === "Camera" ? (
            <SelectControl
              label="Camera"
              value={cameraMode}
              onChange={(value) => setCameraMode(value as typeof cameraMode)}
              options={[
                { value: "traveler-follow", label: "Traveler follow" },
                { value: "route-focus", label: "Route focus" },
                { value: "manual", label: "Manual" },
              ]}
            />
          ) : null}
          {step === "Output" ? (
            <SelectControl
              label="Output"
              value={previewMode}
              onChange={(value) => setPreviewMode(value as typeof previewMode)}
              options={[
                { value: "auto", label: "Auto" },
                { value: "blind", label: "Blind" },
                { value: "low-vision", label: "Low-vision" },
              ]}
            />
          ) : null}
          {step === "Review" ? (
            <div className="rounded-md border border-white/10 bg-black/35 p-4 text-sm leading-6 text-zinc-300">
              <p className="font-semibold text-white">Guided first journey</p>
              <p className="mt-2">
                The tour will point out the accessibility guidance, barrier-removal proof, assistive
                preview, and replay evidence used in the competition demo. A guided flagship run follows.
              </p>
            </div>
          ) : null}
          <p className="mt-4 text-xs leading-5 text-[var(--hud-muted)]">
            Step {stepIndex + 1} of {steps.length}: {step}
          </p>
        </div>
        <footer className="flex flex-wrap justify-between gap-3 border-t border-[var(--hud-line)] p-5">
          <button
            type="button"
            onClick={skip}
            className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--hud-muted)] hover:text-white"
          >
            Skip
          </button>
          <div className="flex gap-2">
            <TacticalButton
              onClick={() => setStepIndex((index) => Math.max(0, index - 1))}
              disabled={stepIndex === 0}
            >
              Back
            </TacticalButton>
            <TacticalButton
              variant="accent"
              onClick={() => {
                if (stepIndex === steps.length - 1) {
                  setStatus("tour");
                  return;
                }
                setStepIndex((index) => Math.min(steps.length - 1, index + 1));
              }}
            >
              {stepIndex === steps.length - 1 ? "Start tour" : "Next"}
            </TacticalButton>
          </div>
        </footer>
      </section>
    </div>
  );
}
