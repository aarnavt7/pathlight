"use client";

import { Joyride, STATUS, type EventData, type Step } from "react-joyride";
import { useOnboardingStore } from "@/lib/store/onboardingStore";

const steps: Step[] = [
  {
    target: '[data-tour="sim-header"]',
    content: "The header frames the current profile, scenario, and live accessibility state.",
    skipBeacon: true,
  },
  {
    target: '[data-tour="guidance-panel"]',
    content: "Trip Guidance shows the current cue, the landmark anchor, and why the route was chosen.",
  },
  {
    target: '[data-tour="sensor-feed"]',
    content: "Assistive output previews how blind and low-vision travelers receive different support.",
  },
  {
    target: '[data-tour="controller-pipeline"]',
    content: "The phase pipeline shows how the journey moves from locating to arrival.",
  },
  {
    target: '[data-tour="telemetry-panel"]',
    content: "Access Metrics quantify reduced drift, higher confidence, lower hazard load, and lower stress.",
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
    content: "Replay tools provide the before-and-after proof that Pathlight removes barriers better than generic routing.",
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
