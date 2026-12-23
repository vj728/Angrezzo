// Pure spaced-repetition review & grading logic for Angrezzo mobile.
// Ported from Lexicommons' public/js/study/scheduler.js and progress.js gradeOf().
// Uses ts-fsrs (same FSRS engine as the web app).

import {
  type Card,
  createEmptyCard,
  fsrs,
  Rating,
} from "ts-fsrs";
import type {
  EvidenceRow,
  Grade,
  Skill,
  SkillMemory,
  WordProgress,
} from "./types";

export const SKILLS: readonly Skill[] = ["read", "hear", "say"];
/** A strength is known when predicted recall >= 0.8 and stability >= 1 day. */
export const KNOWN_AT = 0.8;
/** Misses on different UTC days, after first recall, that mark a leech. */
export const LEECH_LAPSES = 8;
/** Strength levels (0–4) by stability in days: 1 under 2, 2 under 10, 3 under 40, 4 from 40. */
export const LEVEL_DAYS: readonly number[] = [2, 10, 40];

export const DAY_MS = 86_400_000;

const RATING_MAP: Record<Grade, Rating.Again | Rating.Hard | Rating.Good> = {
  again: Rating.Again,
  hard: Rating.Hard,
  good: Rating.Good,
};

const WORST_ORDER: Record<Grade, number> = {
  again: 0,
  hard: 1,
  good: 2,
};

const engine = fsrs({
  request_retention: 0.9,
  maximum_interval: 36500,
  enable_fuzz: false,
  enable_short_term: true,
  learning_steps: [],
  relearning_steps: [],
});

/**
 * Turns one evidence row into an FSRS review grade ("again" | "hard" | "good"),
 * or null for exposure ("met") rows. Matches the web app's gradeOf() rules.
 */
export function gradeOf(row: EvidenceRow): Grade | null {
  if (row.outcome === "met") return null;
  if (row.outcome === "wrong") return "again";
  if (row.help === "answer") return "again";
  if (row.help === "nudge") return "hard";
  // Multiple-choice pick right is easier than free recall, so it starts as "hard".
  if (row.test === "pick") return "hard";
  return "good";
}

/** Strength level (0–4) from FSRS stability in days. */
export function levelOfStability(stabilityDays: number, reps: number): number {
  if (reps <= 0 || stabilityDays <= 0) return 0;
  if (stabilityDays < LEVEL_DAYS[0]) return 1;
  if (stabilityDays < LEVEL_DAYS[1]) return 2;
  if (stabilityDays < LEVEL_DAYS[2]) return 3;
  return 4;
}

/**
 * Predicted recall (0–1) at timestamp `now` using FSRS forgetting curve:
 * R(t, S) = (1 + FACTOR * t / S) ^ DECAY  (FSRS default decay -0.5).
 */
export function recallAt(card: Card, stabilityDays: number, now: number): number {
  if (stabilityDays <= 0) return 0;
  const elapsedDays = Math.max(0, (now - card.last_review!.getTime()) / DAY_MS);
  if (elapsedDays === 0) return 1;
  return Math.pow(1 + (19 / 81) * (elapsedDays / stabilityDays), -0.5);
}

/**
 * Deduplicate reviews of the same unit + skill at the exact same timestamp,
 * keeping the worst grade (same rule as web scheduler.js).
 */
function collapseSameMoment(
  rows: Array<{ at: number; skill: Skill; grade: Grade }>
): Array<{ at: number; skill: Skill; grade: Grade }> {
  const sorted = [...rows].sort((a, b) => a.at - b.at);
  const out: Array<{ at: number; skill: Skill; grade: Grade }> = [];
  for (const row of sorted) {
    const prev = out[out.length - 1];
    if (prev && prev.at === row.at && prev.skill === row.skill) {
      if (WORST_ORDER[row.grade] < WORST_ORDER[prev.grade]) {
        prev.grade = row.grade;
      }
    } else {
      out.push({ ...row });
    }
  }
  return out;
}

/**
 * Replay all evidence rows for a single concept to compute its FSRS memories,
 * levels, due dates, and whether it is due at `now`.
 */
export function computeWordProgress(
  concept: string,
  evidence: readonly EvidenceRow[],
  now: number = Date.now()
): WordProgress {
  const relevant = evidence.filter((r) => r.concept === concept);
  const graded: Array<{ at: number; skill: Skill; grade: Grade }> = [];
  let totalReviews = 0;
  let correctReviews = 0;

  for (const row of relevant) {
    const grade = gradeOf(row);
    if (!grade) continue;
    totalReviews++;
    if (grade !== "again") correctReviews++;
    graded.push({ at: row.at, skill: row.skill, grade });
  }

  const bySkill = new Map<Skill, Array<{ at: number; skill: Skill; grade: Grade }>>();
  for (const item of graded) {
    const list = bySkill.get(item.skill) ?? [];
    list.push(item);
    bySkill.set(item.skill, list);
  }

  const skills: Partial<Record<Skill, SkillMemory>> = {};
  let maxLevel = 0;
  let earliestDue: number | null = null;
  let anyKnown = false;

  for (const [skill, rawReviews] of bySkill) {
    const reviews = collapseSameMoment(rawReviews);
    let card: Card | null = null;
    let firstAt = reviews[0].at;
    let lastAt = reviews[0].at;
    let lastGrade: Grade = reviews[0].grade;
    let recalled = false;
    let lapseDays = 0;
    let lastLapseDay: number | null = null;

    for (const review of reviews) {
      const when = new Date(review.at);
      const base: Card = card ?? createEmptyCard(when);
      const next: Card = engine.next(base, when, RATING_MAP[review.grade]).card;
      const utcDay = Math.floor(review.at / DAY_MS);
      const lapsed = review.grade === "again" && recalled && utcDay !== lastLapseDay;

      card = next;
      lastAt = review.at;
      lastGrade = review.grade;
      if (review.grade !== "again") recalled = true;
      if (lapsed) {
        lapseDays++;
        lastLapseDay = utcDay;
      }
    }

    if (!card) continue;

    // Ensure a review always produces a whole-day future due date (or same-day retry on lapse).
    const rawDue = card.due.getTime();
    const dueAt =
      lastGrade === "again"
        ? Math.max(rawDue, lastAt + DAY_MS)
        : Math.max(rawDue, lastAt + DAY_MS);

    const stability = card.stability;
    const level = levelOfStability(stability, card.reps);
    const r = recallAt(card, stability, now);
    if (stability >= 1 && r >= KNOWN_AT) anyKnown = true;

    skills[skill] = {
      dueAt,
      stability,
      difficulty: card.difficulty,
      reps: card.reps,
      lapses: card.lapses,
      lapseDays,
      lastLapseDay,
      recalled,
      firstAt,
      lastAt,
      lastGrade,
      level,
      leech: lapseDays >= LEECH_LAPSES,
    };

    if (level > maxLevel) maxLevel = level;
    if (earliestDue === null || dueAt < earliestDue) earliestDue = dueAt;
  }

  return {
    concept,
    level: maxLevel,
    nextDueAt: earliestDue,
    isDue: earliestDue !== null && now >= earliestDue,
    known: anyKnown,
    skills,
    totalReviews,
    correctReviews,
  };
}

/** Convenience helper: check if a word is due for review at `now`. */
export function isWordDue(progress: WordProgress, now: number = Date.now()): boolean {
  return progress.nextDueAt !== null && now >= progress.nextDueAt;
}

/** Build a summary map of concept -> WordProgress for all concepts in `evidence`. */
export function computeAllProgress(
  evidence: readonly EvidenceRow[],
  now: number = Date.now()
): Record<string, WordProgress> {
  const concepts = new Set(evidence.map((r) => r.concept));
  const out: Record<string, WordProgress> = {};
  for (const concept of concepts) {
    out[concept] = computeWordProgress(concept, evidence, now);
  }
  return out;
}
