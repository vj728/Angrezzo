export type Skill = "read" | "hear" | "say";
export type Outcome = "right" | "wrong" | "met";
export type TestStrength = "free" | "recall" | "build" | "pick" | "self" | "judged";
export type HelpLevel = "none" | "nudge" | "answer";
export type Grade = "again" | "hard" | "good";

/** One piece of learning evidence, matching the web app's progress.js format. */
export interface EvidenceRow {
  /** Unix timestamp (ms) when the answer or exposure occurred. */
  at: number;
  /** Target language code (e.g. "en" for English). */
  lang: string;
  /** Unit identifier (e.g. "w:water"). */
  concept: string;
  /** Skill tested. */
  skill: Skill;
  /** Result of the attempt. */
  outcome: Outcome;
  /** How strong the test was. */
  test: TestStrength;
  /** Whether the learner used help/hints. */
  help?: HelpLevel;
  /** Lesson id that produced this evidence, if any. */
  lessonId?: string;
}

export interface ReviewEntry {
  at: number;
  skill: Skill;
  grade: Grade;
}

export interface SkillMemory {
  dueAt: number;
  stability: number;
  difficulty: number;
  reps: number;
  lapses: number;
  lapseDays: number;
  lastLapseDay: number | null;
  recalled: boolean;
  firstAt: number;
  lastAt: number;
  lastGrade: Grade;
  /** Computed 0–4 strength level from LEVEL_DAYS. */
  level: number;
  /** Whether the skill is a leech (lapseDays >= LEECH_LAPSES). */
  leech: boolean;
}

export interface WordProgress {
  concept: string;
  /** Highest level across practiced skills (0–4). */
  level: number;
  /** Earliest due timestamp across practiced skills, or null if never graded. */
  nextDueAt: number | null;
  /** Whether any practiced skill is due at the given timestamp. */
  isDue: boolean;
  /** Whether the word is considered known (stability >= 1 day and recall >= KNOWN_AT). */
  known: boolean;
  /** Per-skill FSRS memories. */
  skills: Partial<Record<Skill, SkillMemory>>;
  /** Total graded answers recorded for this word. */
  totalReviews: number;
  /** Total correct graded answers recorded for this word. */
  correctReviews: number;
}

export interface CompletedLessonRecord {
  lessonId: string;
  completedAt: number;
  score: number;
  total: number;
}

export interface StoredProgressData {
  version: 1;
  evidence: EvidenceRow[];
  completedLessons: Record<string, CompletedLessonRecord>;
}
