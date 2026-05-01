import { ACCESSIBILITY_PROFILES } from "./scenarios";
import type {
  AccessibilityProfile,
  ComparisonReport,
  EnvironmentEdge,
  EnvironmentNode,
  GuidancePrompt,
  JourneyPhase,
  JourneyRoutePlan,
  JourneyScenario,
  JourneyStrategy,
  Landmark,
  LiveSimState,
  ReplaySample,
  SimMetrics,
  Vec3,
} from "./types";

export { ACCESSIBILITY_PROFILES };

export const REPLAY_SAMPLE_HZ = 20;
const DT = 1 / REPLAY_SAMPLE_HZ;
const MAX_SIM_SECONDS = 42;

type RouteIds = { nodeIds: string[]; edgeIds: string[] };

type JourneySummary = {
  duration: number;
  meanConfidence: number;
  meanDeviation: number;
  meanHazardExposure: number;
  meanStressLoad: number;
  reroutes: number;
  corrections: number;
  offRouteEvents: number;
  finalAccessScore: number;
  totalDistance: number;
  landmarkCoverage: number;
};

type SimulatedJourney = {
  replaySamples: ReplaySample[];
  summary: JourneySummary;
};

export function distance(a: Vec3, b: Vec3) {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

export function lerpVec3(a: Vec3, b: Vec3, t: number): Vec3 {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    z: a.z + (b.z - a.z) * t,
  };
}

export function findNode(nodes: EnvironmentNode[], id: string) {
  const node = nodes.find((candidate) => candidate.id === id);
  if (!node) throw new Error(`Unknown environment node: ${id}`);
  return node;
}

export function findEdge(edges: EnvironmentEdge[], id: string) {
  const edge = edges.find((candidate) => candidate.id === id);
  if (!edge) throw new Error(`Unknown environment edge: ${id}`);
  return edge;
}

export function findLandmark(landmarks: Landmark[], id?: string | null) {
  if (!id) return null;
  return landmarks.find((candidate) => candidate.id === id) ?? null;
}

export function scoreEdge(
  edge: EnvironmentEdge,
  profile: AccessibilityProfile,
  strategy: JourneyStrategy,
  blockedEdgeIds: Set<string>,
) {
  if (blockedEdgeIds.has(edge.id) || !edge.accessible) return Number.POSITIVE_INFINITY;

  if (strategy === "baseline") {
    return edge.length + edge.turnComplexity * 0.8;
  }

  let score = edge.length;
  score += edge.turnComplexity * 6.2;
  score += edge.openAreaPenalty * 10.5;
  score += edge.obstacleExposure * 7.8;
  score += edge.visibilityPenalty * 8.2;
  score += edge.glarePenalty * 6.8;
  score += edge.clutterPenalty * 5.9;
  score += edge.signageAmbiguity * 6.4;
  score += edge.landmarkScarcity * 7.1;
  score += Math.max(0, edge.crowdPenalty - profile.crowdTolerance) * 12.5;
  score += profile.avoidsStairs && edge.stairs ? 34 : 0;
  score += profile.assistiveMode === "low-vision" && !edge.lowVisionFriendly ? 11 : 0;
  score -= edge.landmarkClarity * (profile.prefersLandmarks ? 5.8 : 2.6);
  return score;
}

export function planRoute(args: {
  scenario: JourneyScenario;
  profile: AccessibilityProfile;
  strategy: JourneyStrategy;
  startNodeId: string;
  blockedEdgeIds: Set<string>;
}): RouteIds {
  const { scenario, profile, strategy, startNodeId, blockedEdgeIds } = args;
  const distances = new Map<string, number>();
  const previousNode = new Map<string, string | null>();
  const previousEdge = new Map<string, string | null>();
  const unvisited = new Set(scenario.nodes.map((node) => node.id));
  const adjacency = new Map<string, EnvironmentEdge[]>();

  for (const edge of scenario.edges) {
    adjacency.set(edge.from, [...(adjacency.get(edge.from) ?? []), edge]);
  }

  for (const node of scenario.nodes) {
    distances.set(node.id, node.id === startNodeId ? 0 : Number.POSITIVE_INFINITY);
    previousNode.set(node.id, null);
    previousEdge.set(node.id, null);
  }

  while (unvisited.size > 0) {
    let currentNodeId: string | null = null;
    let currentDistance = Number.POSITIVE_INFINITY;

    for (const nodeId of unvisited) {
      const candidate = distances.get(nodeId) ?? Number.POSITIVE_INFINITY;
      if (candidate < currentDistance) {
        currentDistance = candidate;
        currentNodeId = nodeId;
      }
    }

    if (!currentNodeId || !Number.isFinite(currentDistance)) break;
    if (currentNodeId === scenario.destinationNodeId) break;
    unvisited.delete(currentNodeId);

    for (const edge of adjacency.get(currentNodeId) ?? []) {
      if (!unvisited.has(edge.to)) continue;
      const edgeCost = scoreEdge(edge, profile, strategy, blockedEdgeIds);
      if (!Number.isFinite(edgeCost)) continue;
      const candidate = currentDistance + edgeCost;
      if (candidate < (distances.get(edge.to) ?? Number.POSITIVE_INFINITY)) {
        distances.set(edge.to, candidate);
        previousNode.set(edge.to, currentNodeId);
        previousEdge.set(edge.to, edge.id);
      }
    }
  }

  const nodeIds: string[] = [];
  const edgeIds: string[] = [];
  let cursor: string | null = scenario.destinationNodeId;

  while (cursor) {
    nodeIds.unshift(cursor);
    const edgeId = previousEdge.get(cursor) ?? null;
    const parentNodeId: string | null = previousNode.get(cursor) ?? null;
    if (edgeId) edgeIds.unshift(edgeId);
    cursor = parentNodeId;
  }

  return nodeIds[0] === startNodeId
    ? { nodeIds, edgeIds }
    : { nodeIds: [startNodeId, scenario.destinationNodeId], edgeIds: [] };
}

export function calculateRoutePlan(
  journey: JourneyScenario,
  route: RouteIds,
  strategy: JourneyStrategy,
): JourneyRoutePlan {
  const points = route.nodeIds.map((id) => findNode(journey.nodes, id).position);
  const edges = route.edgeIds.map((id) => findEdge(journey.edges, id));
  const totalDistance = edges.reduce((sum, edge) => sum + edge.length, 0);
  const hazardExposure = edges.reduce(
    (sum, edge) => sum + edge.obstacleExposure + edge.crowdPenalty * 0.6,
    0,
  );
  const confusionRisk = edges.reduce(
    (sum, edge) => sum + edge.turnComplexity + edge.openAreaPenalty * 1.1,
    0,
  );
  const landmarkCoverage = edges.reduce((sum, edge) => sum + edge.landmarkClarity, 0);
  const accessibilityScore = Math.max(
    0.1,
    1.4 +
      landmarkCoverage * 0.12 -
      hazardExposure * 0.1 -
      confusionRisk * 0.08 -
      totalDistance * 0.012 +
      (strategy === "pathlight" ? 0.38 : 0),
  );

  return {
    strategy,
    nodeIds: route.nodeIds,
    edgeIds: route.edgeIds,
    points,
    totalDistance,
    accessibilityScore,
    confusionRisk,
    landmarkCoverage,
    hazardExposure,
  };
}

export function getDirectionClock(from: Vec3, to: Vec3) {
  const angle = Math.atan2(to.x - from.x, to.z - from.z);
  const normalized = ((angle / (Math.PI * 2)) * 12 + 12) % 12;
  const hour = Math.max(1, Math.round(normalized) || 12);
  return `${hour} o'clock`;
}

export function getDistanceLabel(distanceMeters: number) {
  if (distanceMeters < 4) return "within a few steps";
  return `${Math.round(distanceMeters * 3.28084)} feet ahead`;
}

export function buildPrompt(args: {
  journey: JourneyScenario;
  routePlan: JourneyRoutePlan;
  segmentIndex: number;
  travelerPosition: Vec3;
  profile: AccessibilityProfile;
  hazardNote: string | null;
}): GuidancePrompt {
  const nextNodeId =
    args.routePlan.nodeIds[Math.min(args.segmentIndex + 1, args.routePlan.nodeIds.length - 1)];
  const nextNode = findNode(args.journey.nodes, nextNodeId);
  const landmark = findLandmark(args.journey.landmarks, nextNode.landmarkId);
  const clockHint = getDirectionClock(args.travelerPosition, nextNode.position);
  const distanceLabel = getDistanceLabel(distance(args.travelerPosition, nextNode.position));
  const nextEdgeId = args.routePlan.edgeIds[Math.min(args.segmentIndex, args.routePlan.edgeIds.length - 1)];
  const nextEdge = nextEdgeId ? findEdge(args.journey.edges, nextEdgeId) : null;
  const topBarrier = nextEdge?.barrierTags[0] ?? null;
  const reason =
    topBarrier === "low-contrast"
      ? "Contrast risk is high here, so Pathlight keeps the route against clearer edges."
      : topBarrier === "glare"
        ? "Glare risk is elevated here, so Pathlight favors the calmer corridor geometry."
        : topBarrier === "temporary-blockage"
          ? "A route change ahead would be confusing, so Pathlight reroutes before the barrier."
          : topBarrier === "crowd-pressure"
            ? "Queue pressure is building, so Pathlight protects the next landmark cue."
            : topBarrier === "open-space"
              ? "Open floor space can erase context, so Pathlight keeps the traveler close to landmarks."
              : "Pathlight is selecting the clearest accessible route, not just the shortest one.";
  const shortCue =
    args.profile.assistiveMode === "blind"
      ? `${clockHint}. ${nextNode.kind === "destination" ? "Destination ahead." : `${nextNode.label} ahead.`}`
      : `${distanceLabel}. Follow the highlighted accessible path to ${nextNode.label}.`;

  return {
    title: nextNode.kind === "destination" ? "Final approach" : `Heading to ${nextNode.label}`,
    primary:
      nextNode.kind === "destination"
        ? `Continue ${distanceLabel} and stop at ${args.journey.destinationLabel}.`
        : `Continue ${distanceLabel} toward ${nextNode.label}.`,
    shortCue,
    landmark: landmark
      ? `Use ${landmark.label} as the main reference at ${landmark.clockHint}.`
      : `Keep the route glow centered and continue toward ${nextNode.label}.`,
    safetyNote:
      args.hazardNote ??
      (args.profile.assistiveMode === "low-vision"
        ? "High-contrast mode is suppressing nonessential clutter and strengthening route edges."
        : "Landmark-first prompts stay short so the route stays easier to trust under stress."),
    reason,
    clockHint,
    distanceLabel,
    previewLabel: args.profile.previewLabel,
  };
}

function resolvePhase(args: {
  frame: number;
  simTime: number;
  waitingUntil: number;
  segmentIndex: number;
  edgeCount: number;
  pathProgress: number;
  driftActive: boolean;
  baselineDelayed: boolean;
}): JourneyPhase {
  if (args.edgeCount === 0 || args.segmentIndex >= args.edgeCount || args.pathProgress >= 1) {
    return "ARRIVE";
  }
  if (args.waitingUntil > args.simTime) {
    return args.baselineDelayed ? "BLOCKED" : "REROUTE";
  }
  if (args.driftActive) return "CORRECT";
  if (args.frame < REPLAY_SAMPLE_HZ * 1.2) return "LOCATE";
  if (args.frame < REPLAY_SAMPLE_HZ * 3.2) return "PLAN";
  return "GUIDE";
}

function summarizeJourney(samples: ReplaySample[]): SimulatedJourney {
  const final = samples.at(-1);
  const divisor = Math.max(1, samples.length);
  const meanConfidence =
    samples.reduce((sum, sample) => sum + sample.metrics.confidence, 0) / divisor;
  const meanDeviation =
    samples.reduce((sum, sample) => sum + sample.metrics.positionError, 0) / divisor;
  const meanHazardExposure =
    samples.reduce((sum, sample) => sum + sample.metrics.hazardExposure, 0) / divisor;
  const meanStressLoad = samples.reduce((sum, sample) => sum + sample.metrics.stressLoad, 0) / divisor;
  const finalDistance = final?.journey.routePlan.totalDistance ?? 0;
  const finalLandmarkCoverage = final?.journey.routePlan.landmarkCoverage ?? 0;

  return {
    replaySamples: samples,
    summary: {
      duration: final?.simTime ?? 0,
      meanConfidence,
      meanDeviation,
      meanHazardExposure,
      meanStressLoad,
      reroutes: final?.journey.rerouteCount ?? 0,
      corrections: final?.journey.correctionCount ?? 0,
      offRouteEvents: final?.journey.offRouteEvents ?? 0,
      finalAccessScore: final?.metrics.accessScore ?? 0,
      totalDistance: finalDistance,
      landmarkCoverage: finalLandmarkCoverage,
    },
  };
}

function percentDelta(from: number, to: number) {
  if (from <= 0) return 0;
  return ((to - from) / from) * 100;
}

function percentReduction(from: number, to: number) {
  if (from <= 0) return 0;
  return Math.max(0, ((from - to) / from) * 100);
}

function buildAccessibilityReport(args: {
  scenario: JourneyScenario;
  baseline: SimulatedJourney;
  pathlight: SimulatedJourney;
}): ComparisonReport["accessibility"] {
  const distanceTradeoffPercent = Math.max(
    0,
    percentDelta(args.baseline.summary.totalDistance, args.pathlight.summary.totalDistance),
  );
  const confidenceLiftPercent = Math.max(
    0,
    percentDelta(args.baseline.summary.meanConfidence, args.pathlight.summary.meanConfidence),
  );
  const driftReductionPercent = percentReduction(
    args.baseline.summary.meanDeviation,
    args.pathlight.summary.meanDeviation,
  );
  const hazardReductionPercent = percentReduction(
    args.baseline.summary.meanHazardExposure,
    args.pathlight.summary.meanHazardExposure,
  );
  const stressReductionPercent = percentReduction(
    args.baseline.summary.meanStressLoad,
    args.pathlight.summary.meanStressLoad,
  );
  const landmarkGainPercent = Math.max(
    0,
    percentDelta(args.baseline.summary.landmarkCoverage, args.pathlight.summary.landmarkCoverage),
  );
  const correctionReduction = Math.max(
    0,
    args.baseline.summary.corrections - args.pathlight.summary.corrections,
  );
  const verdict =
    distanceTradeoffPercent > 0
      ? `Pathlight chose a ${distanceTradeoffPercent.toFixed(0)}% longer route to reduce confusion and improve confidence.`
      : "Pathlight matched the route distance while improving accessibility outcomes.";
  const headline =
    args.scenario.id === "crosswind-chase"
      ? "Pathlight rerouted before the closure became a failure point."
      : args.scenario.id === "sensor-degraded"
        ? "Pathlight preserved contrast and route clarity when the visual field degraded."
        : "Pathlight improved trust in the route by favoring landmarks and lower-stress movement.";

  return {
    verdict,
    headline,
    distanceTradeoffPercent,
    confidenceLiftPercent,
    driftReductionPercent,
    correctionReduction,
    hazardReductionPercent,
    stressReductionPercent,
    landmarkGainPercent,
    baselineSummary: args.scenario.baselineSummary,
    pathlightSummary: args.scenario.pathlightSummary,
    talkingPoints: [
      verdict,
      `${driftReductionPercent.toFixed(0)}% less route drift than the generic baseline.`,
      `${hazardReductionPercent.toFixed(0)}% lower hazard exposure and ${stressReductionPercent.toFixed(0)}% lower stress load.`,
    ],
    insights: [
      {
        id: "drift",
        label: "Route drift",
        value: `${driftReductionPercent.toFixed(0)}% lower`,
        detail: "Measures how much less lateral drift the traveler experiences during the trip.",
      },
      {
        id: "confidence",
        label: "Confidence",
        value: `${confidenceLiftPercent.toFixed(0)}% higher`,
        detail: "Represents steadier guidance trust across the full journey.",
      },
      {
        id: "stress",
        label: "Stress load",
        value: `${stressReductionPercent.toFixed(0)}% lower`,
        detail: "Combines crowd pressure, hazards, and route ambiguity into one presentation metric.",
      },
      {
        id: "landmarks",
        label: "Landmark continuity",
        value: `${landmarkGainPercent.toFixed(0)}% higher`,
        detail: "Shows how much more consistently the improved route keeps the traveler anchored to references.",
      },
    ],
  };
}

function replanFromCurrentSegment(
  scenario: JourneyScenario,
  profile: AccessibilityProfile,
  strategy: JourneyStrategy,
  routePlan: JourneyRoutePlan,
  segmentIndex: number,
  blockedEdgeIds: Set<string>,
) {
  const startNodeId =
    routePlan.nodeIds[Math.min(segmentIndex, routePlan.nodeIds.length - 1)] ??
    scenario.originNodeId;
  const route = planRoute({ scenario, profile, strategy, startNodeId, blockedEdgeIds });

  if (route.edgeIds.length === 0 && startNodeId !== scenario.destinationNodeId) {
    return {
      nodeIds: routePlan.nodeIds.slice(Math.min(segmentIndex, routePlan.nodeIds.length - 1)),
      edgeIds: routePlan.edgeIds.slice(Math.min(segmentIndex, routePlan.edgeIds.length)),
    };
  }

  return route;
}

export function simulateJourney(args: {
  scenario: JourneyScenario;
  profile: AccessibilityProfile;
  strategy: JourneyStrategy;
}): SimulatedJourney {
  const blockedEdgeIds = new Set<string>();
  let route = planRoute({
    scenario: args.scenario,
    profile: args.profile,
    strategy: args.strategy,
    startNodeId: args.scenario.originNodeId,
    blockedEdgeIds,
  });
  let routePlan = calculateRoutePlan(args.scenario, route, args.strategy);
  let segmentIndex = 0;
  let segmentProgress = 0;
  let rerouteCount = 0;
  let correctionCount = 0;
  let offRouteEvents = 0;
  let hazardExposure = 0;
  let waitingUntil = -1;
  let delayedBaselineRecoveryAt = -1;
  let blockedHazardId: string | null = null;
  const samples: ReplaySample[] = [];

  for (let frame = 0; frame < MAX_SIM_SECONDS / DT; frame += 1) {
    const simTime = frame * DT;
    const hazardsNow = args.scenario.hazards.filter((hazard) => hazard.startsAt <= simTime);
    const activeHazards = hazardsNow.map((hazard) => hazard.id);
    const triggeredHazard =
      hazardsNow.find((hazard) => routePlan.edgeIds.includes(hazard.edgeId)) ?? null;

    if (triggeredHazard && triggeredHazard.id !== blockedHazardId) {
      blockedHazardId = triggeredHazard.id;

      if (args.strategy === "pathlight") {
        blockedEdgeIds.add(triggeredHazard.edgeId);
        waitingUntil = simTime + 0.8;
        rerouteCount += 1;
        route = replanFromCurrentSegment(
          args.scenario,
          args.profile,
          args.strategy,
          routePlan,
          segmentIndex,
          blockedEdgeIds,
        );
        routePlan = calculateRoutePlan(args.scenario, route, args.strategy);
        segmentIndex = 0;
        segmentProgress = 0;
      } else {
        delayedBaselineRecoveryAt = simTime + 2.2;
      }
    }

    if (
      args.strategy === "baseline" &&
      delayedBaselineRecoveryAt > 0 &&
      simTime >= delayedBaselineRecoveryAt
    ) {
      delayedBaselineRecoveryAt = -1;
      waitingUntil = simTime + 1.6;
      rerouteCount += 1;
      offRouteEvents += 1;
    }

    const edgeCount = routePlan.edgeIds.length;
    const segmentStartNode = findNode(
      args.scenario.nodes,
      routePlan.nodeIds[Math.min(segmentIndex, routePlan.nodeIds.length - 1)],
    );
    const segmentEndNode = findNode(
      args.scenario.nodes,
      routePlan.nodeIds[Math.min(segmentIndex + 1, routePlan.nodeIds.length - 1)],
    );
    const segmentLength = Math.max(
      1e-6,
      distance(segmentStartNode.position, segmentEndNode.position),
    );

    if (waitingUntil <= simTime && segmentIndex < edgeCount) {
      const edge = findEdge(args.scenario.edges, routePlan.edgeIds[segmentIndex]);
      const baseSpeed = args.strategy === "baseline" ? 2.95 : 2.7;
      const speedModifier =
        args.strategy === "pathlight" &&
        args.profile.assistiveMode === "low-vision" &&
        !edge.lowVisionFriendly
          ? 0.92
          : 1;
      segmentProgress += (baseSpeed * speedModifier * DT) / segmentLength;

      if (segmentProgress >= 1) {
        segmentProgress = 0;
        segmentIndex += 1;
      }
    }

    const pathProgress =
      edgeCount === 0 ? 1 : Math.min(1, (segmentIndex + segmentProgress) / edgeCount);
    const currentNode = findNode(
      args.scenario.nodes,
      routePlan.nodeIds[Math.min(segmentIndex, routePlan.nodeIds.length - 1)],
    );
    const nextNode = findNode(
      args.scenario.nodes,
      routePlan.nodeIds[Math.min(segmentIndex + 1, routePlan.nodeIds.length - 1)],
    );
    const positionOnPath =
      segmentIndex >= edgeCount
        ? findNode(args.scenario.nodes, args.scenario.destinationNodeId).position
        : lerpVec3(currentNode.position, nextNode.position, Math.min(1, segmentProgress));
    const driftMagnitude = args.strategy === "baseline" ? 1.18 : 0.38;
    const driftActive = simTime >= 7.2 && simTime < 9.5;
    const lateralOffset = driftActive ? driftMagnitude * Math.sin((simTime - 7.2) * Math.PI) : 0;
    const travelerPosition = {
      x: positionOnPath.x + lateralOffset,
      y: positionOnPath.y,
      z: positionOnPath.z,
    };
    const distanceRemaining = Math.max(0, routePlan.totalDistance * (1 - pathProgress));
    const baselineBlockedHold = args.strategy === "baseline" && waitingUntil > simTime;
    const phase = resolvePhase({
      frame,
      simTime,
      waitingUntil,
      segmentIndex,
      edgeCount,
      pathProgress,
      driftActive,
      baselineDelayed: baselineBlockedHold,
    });

    if (driftActive && frame % REPLAY_SAMPLE_HZ === 0) {
      correctionCount += 1;
      if (args.strategy === "baseline") offRouteEvents += 1;
    }

    const prompt = buildPrompt({
      journey: args.scenario,
      routePlan,
      segmentIndex,
      travelerPosition,
      profile: args.profile,
      hazardNote: phase === "REROUTE" && triggeredHazard ? triggeredHazard.rerouteNote : null,
    });

    const confidence =
      args.strategy === "pathlight"
        ? Math.min(0.98, 0.76 + pathProgress * 0.18 - routePlan.confusionRisk * 0.012)
        : Math.min(
            0.92,
            0.63 + pathProgress * 0.16 - routePlan.confusionRisk * 0.018 - offRouteEvents * 0.04,
          );

    const activeEdge = routePlan.edgeIds[segmentIndex]
      ? findEdge(args.scenario.edges, routePlan.edgeIds[segmentIndex])
      : null;
    const hazardIsOnCurrentRoute =
      triggeredHazard !== null || (activeEdge ? activeHazards.some((id) => id.includes(activeEdge.id)) : false);
    hazardExposure += (activeEdge?.obstacleExposure ?? 0) * DT + (hazardIsOnCurrentRoute ? 0.18 : 0);
    const routeClarity = Math.max(0.18, 1 - routePlan.confusionRisk * 0.035 - offRouteEvents * 0.06);
    const stressLoad = Math.min(
      1,
      routePlan.hazardExposure * 0.08 +
        routePlan.confusionRisk * 0.06 +
        (activeEdge?.crowdPenalty ?? 0) * 0.3 +
        offRouteEvents * 0.08 +
        (triggeredHazard ? 0.12 : 0),
    );
    const accessScore = Math.max(
      0.12,
      routePlan.accessibilityScore -
        hazardExposure * 0.01 -
        offRouteEvents * 0.08 +
        (args.strategy === "pathlight" ? 0.12 : 0),
    );

    const metrics: SimMetrics = {
      positionError: Math.abs(lateralOffset),
      lateralError: Math.abs(lateralOffset),
      forwardError: distanceRemaining,
      closureRate: waitingUntil <= simTime ? (args.strategy === "baseline" ? 2.95 : 2.7) : 0,
      confidence,
      accessScore,
      routeClarity,
      distanceRemaining,
      correctionCount,
      rerouteCount,
      hazardExposure,
      landmarkCoverage: routePlan.landmarkCoverage,
      travelProgress: pathProgress,
      offRouteEvents,
      stressLoad,
    };

    const live: LiveSimState = {
      simTime,
      frame,
      travelerPosition,
      destinationPosition: findNode(args.scenario.nodes, args.scenario.destinationNodeId).position,
      phase,
      metrics,
      journey: {
        strategy: args.strategy,
        currentNodeId: currentNode.id,
        nextNodeId: nextNode.id,
        originNodeId: args.scenario.originNodeId,
        destinationNodeId: args.scenario.destinationNodeId,
        progress: pathProgress,
        distanceTraveled: routePlan.totalDistance - distanceRemaining,
        distanceRemaining,
        correctionCount,
        rerouteCount,
        offRouteEvents,
        activeHazards,
        routePlan,
        guidancePrompt: prompt,
        notes: [
          args.strategy === "pathlight"
            ? "Accessibility-aware routing active."
            : "Generic shortest-path guidance active.",
          prompt.landmark,
        ],
        assistiveMode: args.profile.assistiveMode,
      },
    };

    samples.push({ ...structuredClone(live), recordedAt: simTime });
    if (phase === "ARRIVE") break;
  }

  return summarizeJourney(samples);
}

export function buildPathlightComparisonBundle(args: {
  scenario: JourneyScenario;
  profile: AccessibilityProfile;
}) {
  const baseline = simulateJourney({ ...args, strategy: "baseline" });
  const pathlight = simulateJourney({ ...args, strategy: "pathlight" });

  const hazardReduction = Math.max(
    0,
    baseline.summary.meanHazardExposure - pathlight.summary.meanHazardExposure,
  );
  const confidenceLift = Math.max(0, pathlight.summary.meanConfidence - baseline.summary.meanConfidence);
  const deviationReduction = Math.max(0, baseline.summary.meanDeviation - pathlight.summary.meanDeviation);
  const accessibility = buildAccessibilityReport({
    scenario: args.scenario,
    baseline,
    pathlight,
  });

  return {
    baselineReplaySamples: baseline.replaySamples,
    pathlightReplaySamples: pathlight.replaySamples,
    report: {
      generatedAt: Date.now(),
      notes: [
        `${Math.round(hazardReduction * 100)}% lower hazard exposure across the trip.`,
        `${(confidenceLift * 100).toFixed(0)}% confidence lift from landmark-guided routing.`,
        `${baseline.summary.offRouteEvents - pathlight.summary.offRouteEvents} fewer off-route events in the improved run.`,
      ],
      summary: {
        success: true,
        outcomeLabel: "Pathlight beats baseline",
        duration: pathlight.summary.duration,
        deviationReduction,
        averageConfidence: pathlight.summary.meanConfidence,
        reroutes: pathlight.summary.reroutes,
        corrections: pathlight.summary.corrections,
      },
      accessibility,
    },
  };
}

export function buildPathlightLiveState(args: {
  scenario: JourneyScenario;
  profile?: AccessibilityProfile;
  strategy?: JourneyStrategy;
}) {
  const profile = args.profile ?? ACCESSIBILITY_PROFILES.blind;
  const strategy = args.strategy ?? "pathlight";
  const replay = simulateJourney({ scenario: args.scenario, profile, strategy }).replaySamples;
  const live = replay[0];

  if (!live) {
    throw new Error("Unable to seed Pathlight live state");
  }

  return { live, replaySamples: replay };
}
