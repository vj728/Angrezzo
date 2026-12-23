// Local-only progress storage for Angrezzo mobile.
// Uses AsyncStorage on device, with an injectable KeyValueStore so tests
// can verify persistence across simulated app restarts in Node.

import type {
  CompletedLessonRecord,
  EvidenceRow,
  StoredProgressData,
  WordProgress,
} from "./types";
import { computeAllProgress, computeWordProgress } from "./scheduler";

export const STORAGE_KEY = "angrezzo.progress.v1";

export interface KeyValueStore {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

const emptyData = (): StoredProgressData => ({
  version: 1,
  evidence: [],
  completedLessons: {},
});

function parseStored(raw: string | null): StoredProgressData {
  if (!raw) return emptyData();
  try {
    const parsed = JSON.parse(raw) as Partial<StoredProgressData>;
    if (parsed.version !== 1 || !Array.isArray(parsed.evidence)) {
      return emptyData();
    }
    return {
      version: 1,
      evidence: parsed.evidence,
      completedLessons:
        parsed.completedLessons && typeof parsed.completedLessons === "object"
          ? parsed.completedLessons
          : {},
    };
  } catch {
    return emptyData();
  }
}

export interface ProgressStore {
  load(): Promise<StoredProgressData>;
  addEvidence(rows: readonly EvidenceRow[]): Promise<StoredProgressData>;
  markLessonCompleted(
    lessonId: string,
    score: number,
    total: number,
    completedAt?: number
  ): Promise<CompletedLessonRecord>;
  getWordProgress(concept: string, now?: number): Promise<WordProgress>;
  getAllWordProgress(now?: number): Promise<Record<string, WordProgress>>;
  getCompletedLessons(): Promise<Record<string, CompletedLessonRecord>>;
  clearAll(): Promise<void>;
}

/**
 * Create a ProgressStore backed by any async KeyValueStore.
 * In the app, pass AsyncStorage; in tests, pass an in-memory persistent map.
 */
export function createProgressStore(
  kv: KeyValueStore,
  storageKey: string = STORAGE_KEY
): ProgressStore {
  let cache: StoredProgressData | null = null;

  async function ensureLoaded(): Promise<StoredProgressData> {
    if (!cache) {
      cache = parseStored(await kv.getItem(storageKey));
    }
    return cache;
  }

  async function persist(data: StoredProgressData): Promise<void> {
    cache = data;
    await kv.setItem(storageKey, JSON.stringify(data));
  }

  return {
    async load() {
      const data = await ensureLoaded();
      return {
        version: 1,
        evidence: [...data.evidence],
        completedLessons: { ...data.completedLessons },
      };
    },

    async addEvidence(rows) {
      const data = await ensureLoaded();
      const next: StoredProgressData = {
        ...data,
        evidence: [...data.evidence, ...rows],
      };
      await persist(next);
      return next;
    },

    async markLessonCompleted(lessonId, score, total, completedAt = Date.now()) {
      const data = await ensureLoaded();
      const record: CompletedLessonRecord = {
        lessonId,
        completedAt,
        score,
        total,
      };
      const next: StoredProgressData = {
        ...data,
        completedLessons: {
          ...data.completedLessons,
          [lessonId]: record,
        },
      };
      await persist(next);
      return record;
    },

    async getWordProgress(concept, now = Date.now()) {
      const data = await ensureLoaded();
      return computeWordProgress(concept, data.evidence, now);
    },

    async getAllWordProgress(now = Date.now()) {
      const data = await ensureLoaded();
      return computeAllProgress(data.evidence, now);
    },

    async getCompletedLessons() {
      const data = await ensureLoaded();
      return { ...data.completedLessons };
    },

    async clearAll() {
      cache = emptyData();
      await kv.removeItem(storageKey);
    },
  };
}

let defaultStore: ProgressStore | null = null;

/** Lazily create the device AsyncStorage-backed ProgressStore. */
export async function getDeviceProgressStore(): Promise<ProgressStore> {
  if (!defaultStore) {
    const AsyncStorage = (
      await import("@react-native-async-storage/async-storage")
    ).default;
    defaultStore = createProgressStore(AsyncStorage);
  }
  return defaultStore;
}
