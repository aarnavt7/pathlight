import { describe, expect, test } from "bun:test";
import {
  ACCESSIBILITY_PROFILES,
  buildPathlightComparisonBundle,
  buildPathlightLiveState,
} from "./engine";
import { getScenarioById } from "./scenarios";

const scenarioIds = [
  "steady-approach",
  "crosswind-chase",
  "sensor-degraded",
  "night-water-passive",
];

describe("Pathlight journey contracts", () => {
  for (const scenarioId of scenarioIds) {
    test(`${scenarioId} completes both baseline and Pathlight journeys`, () => {
      const bundle = buildPathlightComparisonBundle({
        scenario: getScenarioById(scenarioId),
        profile: ACCESSIBILITY_PROFILES.blind,
      });
      expect(bundle.baselineReplaySamples.at(-1)?.phase).toBe("ARRIVE");
      expect(bundle.pathlightReplaySamples.at(-1)?.phase).toBe("ARRIVE");
      expect(bundle.baselineReplaySamples.at(-1)?.journey.distanceRemaining).toBeLessThanOrEqual(
        0.001,
      );
      expect(bundle.pathlightReplaySamples.at(-1)?.journey.distanceRemaining).toBeLessThanOrEqual(
        0.001,
      );
    });
  }

  test("normal trip prefers calmer landmark-rich route over shortest north corridor", () => {
    const bundle = buildPathlightComparisonBundle({
      scenario: getScenarioById("steady-approach"),
      profile: ACCESSIBILITY_PROFILES.blind,
    });
    const baselineLast = bundle.baselineReplaySamples.at(-1)!;
    const pathlightLast = bundle.pathlightReplaySamples.at(-1)!;
    expect(baselineLast.journey.routePlan.nodeIds).toContain("north-corridor");
    expect(pathlightLast.journey.routePlan.nodeIds).toContain("elevator-lobby");
    expect(pathlightLast.journey.routePlan.nodeIds).toContain("south-corridor");
    expect(pathlightLast.metrics.accessScore).toBeGreaterThan(baselineLast.metrics.accessScore);
  });

  test("blocked corridor reroutes earlier with lower hazard load", () => {
    const bundle = buildPathlightComparisonBundle({
      scenario: getScenarioById("crosswind-chase"),
      profile: ACCESSIBILITY_PROFILES.blind,
    });
    const baselineLast = bundle.baselineReplaySamples.at(-1)!;
    const pathlightLast = bundle.pathlightReplaySamples.at(-1)!;
    expect(baselineLast.journey.routePlan.edgeIds).toContain("checkpoint-north");
    expect(pathlightLast.journey.routePlan.edgeIds).not.toContain("checkpoint-north");
    expect(pathlightLast.journey.offRouteEvents).toBeLessThan(
      baselineLast.journey.offRouteEvents,
    );
    expect(pathlightLast.metrics.accessScore).toBeGreaterThan(baselineLast.metrics.accessScore);
  });

  test("low-vision guidance emits landmark, clock, distance, and high-contrast safety language", () => {
    const seeded = buildPathlightLiveState({
      scenario: getScenarioById("sensor-degraded"),
      profile: ACCESSIBILITY_PROFILES.lowVision,
    });
    const prompt = seeded.live.journey.guidancePrompt;
    expect(prompt.title.length).toBeGreaterThan(0);
    expect(prompt.primary.length).toBeGreaterThan(0);
    expect(prompt.landmark.length).toBeGreaterThan(0);
    expect(prompt.clockHint).toContain("o'clock");
    expect(prompt.distanceLabel).toContain("ahead");
    expect(prompt.safetyNote).toContain("High-contrast mode");
  });
});
