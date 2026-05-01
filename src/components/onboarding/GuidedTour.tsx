"use client";

import { Joyride, STATUS, type EventData, type Step } from "react-joyride";
import { useOnboardingStore } from "@/lib/store/onboardingStore";

const steps: Step[] = [
  {
    target: '[data-tour="sim-header"]',
    content: "The header tracks phase, live/replay state, simulator time, and frame.",
    skipBeacon: true,
  },
  {
    target: '[data-tour="guidance-panel"]',
    content: "Trip Guidance shows the current prompt, landmark, distance cue, and clock direction.",
  },
  {
    target: '[data-tour="sensor-feed"]',
    content: "Assistive output previews audio, landmark, hazard, and low-vision route-glow language.",
  },
  {
    target: '[data-tour="controller-pipeline"]',
    content: "The phase pipeline shows how the journey moves from locating to arrival.",
  },
  {
    target: '[data-tour="telemetry-panel"]',
    content: "Access Metrics quantify drift, confidence, hazard load, clarity, and off-route events.",
  },
  {
    target: '[data-tour="scenario-panel"]',
    content: "Journey Setup controls the preset, traveler mode, camera, speed, and live run.",
  },
  {
    target: '[data-tour="run-controls"]',
    content: "Use these controls to start, pause, and reset deterministic journeys.",
  },
  {
    target: '[data-tour="replay-panel"]',
    content: "Replay tools compare baseline and Pathlight, scrub the timeline, and save local runs.",
  },
];

export function GuidedTour() {
  const status = useOnboardingStore((state) => state.status);
  const setStatus = useOnboardingStore((state) => state.setStatus);
  const skip = useOnboardingStore((state) => state.skip);

  if (status !== "tour") return null;

  function handleEvent(data: EventData) {
    if (data.status === STATUS.FINISHED) {
      setStatus("guided-run");
    }
    if (data.status === STATUS.SKIPPED) {
      skip();
    }
  }

  return (
    <Joyride
      steps={steps}
      run
      continuous
      onEvent={handleEvent}
      options={{
        zIndex: 60,
        backgroundColor: "#101116",
        primaryColor: "#e36b17",
        textColor: "#eef1f5",
        showProgress: true,
        buttons: ["back", "skip", "primary"],
        skipBeacon: false,
      }}
      styles={{
        tooltip: {
          border: "1px solid rgba(255,255,255,0.12)",
          borderRadius: 10,
        },
        buttonPrimary: {
          color: "#000",
        },
      }}
    />
  );
}
