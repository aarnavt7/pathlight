import type {
  ComparisonReport,
  JourneyPhase,
  JourneyScenario,
  LiveSimState,
  ReplaySample,
} from "./types";

export const USER_PREFS_KEY = "pathlight:user-prefs:v1";
export const RUN_SUMMARIES_KEY = "pathlight:run-summaries:v1";
export const REPLAY_DB_NAME = "pathlight-replays:v1";
export const REPLAY_STORE_NAME = "saved-replays";
export const MAX_RUN_SUMMARIES = 12;

export type SavedRunSummary = {
  id: string;
  scenarioId: string;
  scenarioName: string;
  travelerProfile: string;
  status: JourneyPhase;
  durationSec: number;
  replayLength: number;
  completedAt: number;
  hasReplay: boolean;
  summary: {
    deviationMeters: number;
    accessScore: number;
    confidence: number;
    abortReason: string | null;
  };
  report: Pick<ComparisonReport["accessibility"], "headline" | "verdict" | "talkingPoints"> | null;
};

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const value = window.localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

function openReplayDb() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB is not available in this browser context."));
      return;
    }

    const request = indexedDB.open(REPLAY_DB_NAME, 1);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(REPLAY_STORE_NAME)) {
        db.createObjectStore(REPLAY_STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Unable to open replay database."));
  });
}

export async function saveReplay(runId: string, replaySamples: ReplaySample[]) {
  const db = await openReplayDb();

  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(REPLAY_STORE_NAME, "readwrite");
    transaction.objectStore(REPLAY_STORE_NAME).put(replaySamples, runId);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error("Unable to save replay."));
  });

  db.close();
}

export async function loadReplay(runId: string) {
  const db = await openReplayDb();
  const samples = await new Promise<ReplaySample[]>((resolve, reject) => {
    const transaction = db.transaction(REPLAY_STORE_NAME, "readonly");
    const request = transaction.objectStore(REPLAY_STORE_NAME).get(runId);
    request.onsuccess = () => resolve((request.result as ReplaySample[]) ?? []);
    request.onerror = () => reject(request.error ?? new Error("Unable to load replay."));
  });

  db.close();
  return samples;
}

export function listRunSummaries() {
  return readJson<SavedRunSummary[]>(RUN_SUMMARIES_KEY, []);
}

export function saveRunSummary(summary: SavedRunSummary) {
  const next = [summary, ...listRunSummaries().filter((candidate) => candidate.id !== summary.id)].slice(
    0,
    MAX_RUN_SUMMARIES,
  );
  writeJson(RUN_SUMMARIES_KEY, next);
  return summary;
}

export async function saveLocalRunSnapshot(input: {
  scenario: Pick<JourneyScenario, "id" | "name">;
  state: Pick<LiveSimState, "phase" | "simTime" | "metrics">;
  replaySamples: ReplaySample[];
  travelerProfile: string;
  report?: ComparisonReport | null;
}) {
  const runId = crypto.randomUUID();
  await saveReplay(runId, input.replaySamples);
  const summary: SavedRunSummary = {
    id: runId,
    scenarioId: input.scenario.id,
    scenarioName: input.scenario.name,
    travelerProfile: input.travelerProfile,
    status: input.state.phase,
    durationSec: Number(input.state.simTime.toFixed(2)),
    replayLength: input.replaySamples.length,
    completedAt: Date.now(),
    hasReplay: true,
    summary: {
      deviationMeters: Number(input.state.metrics.positionError.toFixed(3)),
      accessScore: Number(input.state.metrics.accessScore.toFixed(3)),
      confidence: Number(input.state.metrics.confidence.toFixed(3)),
      abortReason: null,
    },
    report: input.report
      ? {
          headline: input.report.accessibility.headline,
          verdict: input.report.accessibility.verdict,
          talkingPoints: input.report.accessibility.talkingPoints,
        }
      : null,
  };
  return saveRunSummary(summary);
}
