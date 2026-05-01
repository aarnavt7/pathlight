import type {
  AccessibilityProfile,
  EnvironmentEdge,
  EnvironmentNode,
  HazardEvent,
  JourneyScenario,
  Landmark,
} from "./types";

export const ACCESSIBILITY_PROFILES = {
  blind: {
    id: "blind-landmark",
    name: "Blind mode",
    subtitle: "Landmark-first audio guidance",
    assistiveMode: "blind",
    prefersLandmarks: true,
    prefersLowComplexity: true,
    avoidsStairs: true,
    crowdTolerance: 0.34,
    previewLabel: "Audio first",
  },
  lowVision: {
    id: "low-vision-contrast",
    name: "Low-vision mode",
    subtitle: "Contrast, simplification, and route glow",
    assistiveMode: "low-vision",
    prefersLandmarks: true,
    prefersLowComplexity: true,
    avoidsStairs: true,
    crowdTolerance: 0.42,
    previewLabel: "Contrast first",
  },
  firstTrip: {
    id: "first-trip",
    name: "First-time traveler",
    subtitle: "Calm pacing with fewer ambiguous turns",
    assistiveMode: "blind",
    prefersLandmarks: true,
    prefersLowComplexity: true,
    avoidsStairs: true,
    crowdTolerance: 0.28,
    previewLabel: "Confidence first",
  },
  crowdAware: {
    id: "crowd-aware",
    name: "Crowd-aware mode",
    subtitle: "Avoids queue pressure and noisy chokepoints",
    assistiveMode: "low-vision",
    prefersLandmarks: true,
    prefersLowComplexity: true,
    avoidsStairs: true,
    crowdTolerance: 0.22,
    previewLabel: "Stress reduction",
  },
} satisfies Record<string, AccessibilityProfile>;

const baseLandmarks: Landmark[] = [
  {
    id: "help-desk",
    label: "Help desk",
    kind: "service",
    position: { x: -5, y: 0.2, z: 6 },
    clockHint: "10 o'clock",
    visibilityBoost: 0.95,
  },
  {
    id: "security-arch",
    label: "Security arch",
    kind: "checkpoint",
    position: { x: 0, y: 0.2, z: 13.6 },
    clockHint: "12 o'clock",
    visibilityBoost: 0.9,
  },
  {
    id: "elevator-bank",
    label: "Elevator bank",
    kind: "elevator",
    position: { x: -6.4, y: 0.2, z: 23.5 },
    clockHint: "9 o'clock",
    visibilityBoost: 0.86,
  },
  {
    id: "window-wall",
    label: "Window wall",
    kind: "landmark",
    position: { x: 9.8, y: 0.2, z: 27 },
    clockHint: "2 o'clock",
    visibilityBoost: 0.78,
  },
  {
    id: "charging-lounge",
    label: "Charging lounge",
    kind: "service",
    position: { x: -8, y: 0.2, z: 30.4 },
    clockHint: "8 o'clock",
    visibilityBoost: 0.7,
  },
  {
    id: "gate-beacon",
    label: "Gate B12",
    kind: "gate",
    position: { x: 10, y: 0.2, z: 35 },
    clockHint: "2 o'clock",
    visibilityBoost: 1,
  },
];

const baseNodes: EnvironmentNode[] = [
  {
    id: "curb-entry",
    label: "Curb entry",
    kind: "origin",
    position: { x: 0, y: 0, z: 0 },
    landmarkId: "help-desk",
    openAreaPenalty: 0.35,
    signageClarity: 0.55,
  },
  {
    id: "checkin",
    label: "Check-in spine",
    kind: "corridor",
    position: { x: 0, y: 0, z: 7 },
    landmarkId: "help-desk",
    openAreaPenalty: 0.42,
    signageClarity: 0.58,
  },
  {
    id: "checkpoint-entry",
    label: "Security queue",
    kind: "checkpoint",
    position: { x: 0, y: 0, z: 12 },
    landmarkId: "security-arch",
    openAreaPenalty: 0.2,
    signageClarity: 0.8,
  },
  {
    id: "checkpoint-exit",
    label: "Post-checkpoint junction",
    kind: "junction",
    position: { x: 0, y: 0, z: 18 },
    landmarkId: "security-arch",
    openAreaPenalty: 0.38,
    signageClarity: 0.74,
  },
  {
    id: "elevator-lobby",
    label: "Elevator lobby",
    kind: "elevator",
    position: { x: -6, y: 0, z: 23 },
    landmarkId: "elevator-bank",
    openAreaPenalty: 0.18,
    signageClarity: 0.9,
  },
  {
    id: "north-corridor",
    label: "North corridor",
    kind: "corridor",
    position: { x: 7, y: 0, z: 25 },
    landmarkId: "window-wall",
    openAreaPenalty: 0.65,
    signageClarity: 0.46,
  },
  {
    id: "south-corridor",
    label: "South corridor",
    kind: "corridor",
    position: { x: -7, y: 0, z: 29 },
    landmarkId: "charging-lounge",
    openAreaPenalty: 0.22,
    signageClarity: 0.76,
  },
  {
    id: "gate-b12",
    label: "Gate B12",
    kind: "destination",
    position: { x: 10, y: 0, z: 35 },
    landmarkId: "gate-beacon",
    openAreaPenalty: 0.08,
    signageClarity: 0.92,
  },
  {
    id: "gate-c4",
    label: "Gate C4",
    kind: "destination",
    position: { x: -10, y: 0, z: 35 },
    landmarkId: "gate-beacon",
    openAreaPenalty: 0.08,
    signageClarity: 0.92,
  },
];

const baseEdges: EnvironmentEdge[] = [
  {
    id: "entry-checkin",
    from: "curb-entry",
    to: "checkin",
    length: 7,
    turnComplexity: 0.1,
    obstacleExposure: 0.12,
    crowdPenalty: 0.22,
    landmarkClarity: 0.9,
    lowVisionFriendly: true,
    accessible: true,
    stairs: false,
    elevator: false,
    openAreaPenalty: 0.3,
  },
  {
    id: "checkin-checkpoint",
    from: "checkin",
    to: "checkpoint-entry",
    length: 5,
    turnComplexity: 0.15,
    obstacleExposure: 0.18,
    crowdPenalty: 0.36,
    landmarkClarity: 0.88,
    lowVisionFriendly: true,
    accessible: true,
    stairs: false,
    elevator: false,
    openAreaPenalty: 0.26,
  },
  {
    id: "checkpoint-lanes",
    from: "checkpoint-entry",
    to: "checkpoint-exit",
    length: 6,
    turnComplexity: 0.18,
    obstacleExposure: 0.42,
    crowdPenalty: 0.55,
    landmarkClarity: 0.8,
    lowVisionFriendly: true,
    accessible: true,
    stairs: false,
    elevator: false,
    openAreaPenalty: 0.18,
  },
  {
    id: "checkpoint-north",
    from: "checkpoint-exit",
    to: "north-corridor",
    length: 10,
    turnComplexity: 0.55,
    obstacleExposure: 0.66,
    crowdPenalty: 0.7,
    landmarkClarity: 0.42,
    lowVisionFriendly: false,
    accessible: true,
    stairs: false,
    elevator: false,
    openAreaPenalty: 0.72,
  },
  {
    id: "checkpoint-elevator",
    from: "checkpoint-exit",
    to: "elevator-lobby",
    length: 7.5,
    turnComplexity: 0.2,
    obstacleExposure: 0.16,
    crowdPenalty: 0.24,
    landmarkClarity: 0.92,
    lowVisionFriendly: true,
    accessible: true,
    stairs: false,
    elevator: true,
    openAreaPenalty: 0.14,
  },
  {
    id: "elevator-south",
    from: "elevator-lobby",
    to: "south-corridor",
    length: 6.2,
    turnComplexity: 0.18,
    obstacleExposure: 0.12,
    crowdPenalty: 0.18,
    landmarkClarity: 0.86,
    lowVisionFriendly: true,
    accessible: true,
    stairs: false,
    elevator: true,
    openAreaPenalty: 0.16,
  },
  {
    id: "north-gate-b12",
    from: "north-corridor",
    to: "gate-b12",
    length: 10.5,
    turnComplexity: 0.16,
    obstacleExposure: 0.18,
    crowdPenalty: 0.34,
    landmarkClarity: 0.64,
    lowVisionFriendly: true,
    accessible: true,
    stairs: false,
    elevator: false,
    openAreaPenalty: 0.28,
  },
  {
    id: "south-gate-c4",
    from: "south-corridor",
    to: "gate-c4",
    length: 6.5,
    turnComplexity: 0.12,
    obstacleExposure: 0.12,
    crowdPenalty: 0.2,
    landmarkClarity: 0.92,
    lowVisionFriendly: true,
    accessible: true,
    stairs: false,
    elevator: false,
    openAreaPenalty: 0.12,
  },
  {
    id: "south-connector",
    from: "south-corridor",
    to: "gate-b12",
    length: 17,
    turnComplexity: 0.38,
    obstacleExposure: 0.22,
    crowdPenalty: 0.18,
    landmarkClarity: 0.84,
    lowVisionFriendly: true,
    accessible: true,
    stairs: false,
    elevator: false,
    openAreaPenalty: 0.18,
  },
];

function cloneLandmarks(destinationLabel: string) {
  return baseLandmarks.map((landmark) =>
    landmark.id === "gate-beacon"
      ? { ...landmark, label: destinationLabel }
      : { ...landmark, position: { ...landmark.position } },
  );
}

function cloneNodes(destinationNodeId: string) {
  return baseNodes.map((node) => ({
    ...node,
    position: { ...node.position },
    kind: node.id === destinationNodeId ? "destination" : node.kind,
  }));
}

function cloneEdges(overrides?: Partial<Record<string, Partial<EnvironmentEdge>>>) {
  return baseEdges.map((edge) => ({ ...edge, ...(overrides?.[edge.id] ?? {}) }));
}

function makeScenario(input: {
  id: string;
  name: string;
  description: string;
  destinationNodeId?: string;
  destinationLabel?: string;
  hazards?: HazardEvent[];
  baselineSummary: string;
  pathlightSummary: string;
  edgeOverrides?: Partial<Record<string, Partial<EnvironmentEdge>>>;
}): JourneyScenario {
  const destinationNodeId = input.destinationNodeId ?? "gate-b12";
  const destinationLabel = input.destinationLabel ?? "Gate B12";

  return {
    id: input.id,
    name: input.name,
    description: input.description,
    originNodeId: "curb-entry",
    destinationNodeId,
    environmentLabel: "Terminal A checkpoint and concourse",
    destinationLabel,
    baselineSummary: input.baselineSummary,
    pathlightSummary: input.pathlightSummary,
    landmarks: cloneLandmarks(destinationLabel),
    nodes: cloneNodes(destinationNodeId),
    edges: cloneEdges(input.edgeOverrides),
    hazards: input.hazards ?? [],
  };
}

export const scenarioPresets: JourneyScenario[] = [
  makeScenario({
    id: "steady-approach",
    name: "Normal route",
    description:
      "A clean trip from terminal entry to Gate B12. Pathlight favors landmarks and calmer turns instead of pure shortest distance.",
    baselineSummary:
      "Baseline chooses the shorter north corridor even though it is visually ambiguous and easier to drift through.",
    pathlightSummary:
      "Pathlight slightly lengthens the trip to stay landmark-rich, lower stress, and easier to follow.",
  }),
  makeScenario({
    id: "crosswind-chase",
    name: "Blocked corridor",
    description:
      "The usual north corridor closes mid-journey. Pathlight reroutes early toward the elevator lobby and south corridor before the traveler reaches the barrier.",
    baselineSummary:
      "Baseline continues toward the closed north corridor, reacts late, and accumulates off-route drift near the barrier.",
    pathlightSummary:
      "Pathlight avoids the north corridor by favoring elevator-lobby landmarks and a calmer southern connector.",
    hazards: [
      {
        id: "checkpoint-north-closure",
        label: "temporary corridor closure",
        edgeId: "checkpoint-north",
        startsAt: 8.2,
        severity: "warn",
        note: "A temporary barrier changes the usual walking path.",
        rerouteNote:
          "Barrier detected ahead. Pathlight is switching to a calmer, landmark-rich route before the closure becomes confusing.",
      },
    ],
  }),
  makeScenario({
    id: "sensor-degraded",
    name: "Elevator reroute",
    description:
      "Evening lighting and stronger low-vision penalties make the route planner value simpler geometry and elevator access over the shortest open-floor path.",
    destinationNodeId: "gate-c4",
    destinationLabel: "Gate C4",
    baselineSummary:
      "Baseline still optimizes for travel distance and gives less value to contrast and landmark continuity.",
    pathlightSummary:
      "Pathlight keeps the traveler near clear landmarks, elevator access, and higher-contrast corridor geometry.",
    edgeOverrides: {
      "checkpoint-north": {
        lowVisionFriendly: false,
        obstacleExposure: 0.74,
        openAreaPenalty: 0.78,
      },
      "checkpoint-lanes": {
        obstacleExposure: 0.48,
        crowdPenalty: 0.62,
      },
    },
  }),
  makeScenario({
    id: "night-water-passive",
    name: "Checkpoint congestion",
    description:
      "Queue pressure and a crowded checkpoint exit make the improved route favor a slightly longer but calmer corridor after security.",
    baselineSummary:
      "Baseline pushes through the crowded checkpoint lane and then takes the shorter but visually ambiguous north corridor.",
    pathlightSummary:
      "Pathlight absorbs a short hold, then chooses the calmer landmark-rich corridor after security.",
    hazards: [
      {
        id: "checkpoint-lanes-congestion",
        label: "checkpoint congestion",
        edgeId: "checkpoint-lanes",
        startsAt: 5.6,
        severity: "notice",
        note: "The checkpoint lane slows as queue pressure builds.",
        rerouteNote:
          "Congestion ahead. Pathlight is slowing the pace and preserving the next landmark cue.",
      },
    ],
    edgeOverrides: {
      "checkpoint-lanes": {
        crowdPenalty: 0.76,
        obstacleExposure: 0.58,
      },
      "checkpoint-north": {
        crowdPenalty: 0.76,
        obstacleExposure: 0.7,
      },
    },
  }),
];

export function getScenarioById(id: string) {
  return scenarioPresets.find((scenario) => scenario.id === id) ?? scenarioPresets[0];
}

export function getProfileById(id: string) {
  return (
    Object.values(ACCESSIBILITY_PROFILES).find((profile) => profile.id === id) ??
    ACCESSIBILITY_PROFILES.blind
  );
}
