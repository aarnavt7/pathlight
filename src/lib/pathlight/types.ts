export type Vec3 = { x: number; y: number; z: number };

export type JourneyPhase =
  | "LOCATE"
  | "PLAN"
  | "GUIDE"
  | "CORRECT"
  | "ARRIVE"
  | "REROUTE"
  | "BLOCKED"
  | "RECOVER";

export type Landmark = {
  id: string;
  label: string;
  kind: "landmark" | "checkpoint" | "service" | "elevator" | "gate" | "hazard";
  position: Vec3;
  clockHint: string;
  visibilityBoost: number;
};

export type EnvironmentNode = {
  id: string;
  label: string;
  kind:
    | "origin"
    | "junction"
    | "checkpoint"
    | "corridor"
    | "elevator"
    | "gate"
    | "service"
    | "destination";
  position: Vec3;
  landmarkId?: string | null;
  openAreaPenalty: number;
  signageClarity: number;
};

export type EnvironmentEdge = {
  id: string;
  from: string;
  to: string;
  length: number;
  turnComplexity: number;
  obstacleExposure: number;
  crowdPenalty: number;
  landmarkClarity: number;
  lowVisionFriendly: boolean;
  accessible: boolean;
  stairs: boolean;
  elevator: boolean;
  openAreaPenalty: number;
};

export type HazardEvent = {
  id: string;
  label: string;
  edgeId: string;
  startsAt: number;
  severity: "notice" | "warn" | "critical";
  note: string;
  rerouteNote: string;
};

export type AccessibilityProfile = {
  id: string;
  name: string;
  subtitle: string;
  assistiveMode: "blind" | "low-vision";
  prefersLandmarks: boolean;
  prefersLowComplexity: boolean;
  avoidsStairs: boolean;
  crowdTolerance: number;
  previewLabel: string;
};

export type GuidancePrompt = {
  title: string;
  primary: string;
  landmark: string;
  safetyNote: string;
  clockHint: string;
  distanceLabel: string;
  previewLabel: string;
};

export type JourneyStrategy = "baseline" | "pathlight";

export type JourneyRoutePlan = {
  strategy: JourneyStrategy;
  nodeIds: string[];
  edgeIds: string[];
  points: Vec3[];
  totalDistance: number;
  accessibilityScore: number;
  confusionRisk: number;
  landmarkCoverage: number;
  hazardExposure: number;
};

export type JourneySnapshot = {
  strategy: JourneyStrategy;
  currentNodeId: string;
  nextNodeId: string | null;
  originNodeId: string;
  destinationNodeId: string;
  progress: number;
  distanceTraveled: number;
  distanceRemaining: number;
  correctionCount: number;
  rerouteCount: number;
  offRouteEvents: number;
  activeHazards: string[];
  routePlan: JourneyRoutePlan;
  guidancePrompt: GuidancePrompt;
  notes: string[];
  assistiveMode: AccessibilityProfile["assistiveMode"];
};

export type JourneyScenario = {
  id: string;
  name: string;
  description: string;
  originNodeId: string;
  destinationNodeId: string;
  environmentLabel: string;
  destinationLabel: string;
  landmarks: Landmark[];
  nodes: EnvironmentNode[];
  edges: EnvironmentEdge[];
  hazards: HazardEvent[];
  baselineSummary: string;
  pathlightSummary: string;
};

export type SimMetrics = {
  positionError: number;
  lateralError: number;
  forwardError: number;
  closureRate: number;
  confidence: number;
  accessScore: number;
  routeClarity: number;
  distanceRemaining: number;
  correctionCount: number;
  rerouteCount: number;
  hazardExposure: number;
  landmarkCoverage: number;
  travelProgress: number;
  offRouteEvents: number;
};

export type LiveSimState = {
  simTime: number;
  frame: number;
  travelerPosition: Vec3;
  destinationPosition: Vec3;
  phase: JourneyPhase;
  metrics: SimMetrics;
  journey: JourneySnapshot;
};

export type ReplaySample = LiveSimState & { recordedAt: number };

export const PHASE_LABELS: Record<JourneyPhase, string> = {
  LOCATE: "Locate",
  PLAN: "Plan",
  GUIDE: "Guide",
  CORRECT: "Correct",
  ARRIVE: "Arrive",
  REROUTE: "Reroute",
  BLOCKED: "Blocked",
  RECOVER: "Recover",
};
