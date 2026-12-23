// Tests for Angrezzo mobile's review logic (scheduler.ts) and local storage (storage.ts).
// Compiled with TypeScript into .tmp-study-test/ and executed in Node.
// Run with: npm run test:study

import assert from "node:assert/strict";
import {
  DAY_MS,
  computeWordProgress,
  gradeOf,
  isWordDue,
} from "../.tmp-study-test/scheduler.js";
import {
  STORAGE_KEY,
  createProgressStore,
} from "../.tmp-study-test/storage.js";

let passed = 0;
async function test(name, fn) {
  await fn();
  console.log(`ok    ${name}`);
  passed++;
}

function makeMemoryKV(initial = new Map()) {
  const map = new Map(initial);
  return {
    map,
    async getItem(k) {
      return map.has(k) ? map.get(k) : null;
    },
    async setItem(k, v) {
      map.set(k, v);
    },
    async removeItem(k) {
      map.delete(k);
    },
  };
}

const T0 = Date.UTC(2026, 11, 23, 10, 0, 0);

// 1. Correct answers
await test("correct recall answer grades good and builds memory", () => {
  const row = {
    at: T0,
    lang: "en",
    concept: "w:water",
    skill: "read",
    outcome: "right",
    test: "recall",
  };
  assert.equal(gradeOf(row), "good");
  const p = computeWordProgress("w:water", [row], T0);
  assert.equal(p.totalReviews, 1);
  assert.equal(p.correctReviews, 1);
  assert.ok(p.level >= 1, `expected level >= 1, got ${p.level}`);
  assert.ok(p.nextDueAt > T0, "nextDueAt should be in the future");
  assert.equal(p.isDue, false);
});

await test("correct multiple-choice pick grades hard (easier than recall)", () => {
  const row = {
    at: T0,
    lang: "en",
    concept: "w:tea",
    skill: "read",
    outcome: "right",
    test: "pick",
  };
  assert.equal(gradeOf(row), "hard");
});

await test("repeated correct answers increase stability and push review date further out", () => {
  const r1 = { at: T0, lang: "en", concept: "w:book", skill: "read", outcome: "right", test: "recall" };
  const p1 = computeWordProgress("w:book", [r1], T0);

  const t2 = p1.nextDueAt;
  const r2 = { at: t2, lang: "en", concept: "w:book", skill: "read", outcome: "right", test: "recall" };
  const p2 = computeWordProgress("w:book", [r1, r2], t2);

  assert.equal(p2.totalReviews, 2);
  assert.equal(p2.correctReviews, 2);
  assert.ok(p2.skills.read.stability > p1.skills.read.stability, "stability should grow");
  assert.ok(p2.nextDueAt - t2 >= p1.nextDueAt - T0, "next interval should stay >= previous interval");
});

await test("exposure ('met') rows are not graded and do not schedule reviews", () => {
  const row = { at: T0, lang: "en", concept: "w:house", skill: "read", outcome: "met", test: "pick" };
  assert.equal(gradeOf(row), null);
  const p = computeWordProgress("w:house", [row], T0);
  assert.equal(p.totalReviews, 0);
  assert.equal(p.nextDueAt, null);
  assert.equal(p.level, 0);
});

// 2. Wrong answers
await test("wrong answer grades again and records a lapse after being recalled", () => {
  const r1 = { at: T0, lang: "en", concept: "w:apple", skill: "read", outcome: "right", test: "recall" };
  const p1 = computeWordProgress("w:apple", [r1], T0);

  const wrongAt = T0 + 3 * DAY_MS;
  const r2 = { at: wrongAt, lang: "en", concept: "w:apple", skill: "read", outcome: "wrong", test: "recall" };
  assert.equal(gradeOf(r2), "again");

  const p2 = computeWordProgress("w:apple", [r1, r2], wrongAt);
  assert.equal(p2.totalReviews, 2);
  assert.equal(p2.correctReviews, 1);
  assert.equal(p2.skills.read.lapseDays, 1);
  assert.ok(p2.skills.read.stability < p1.skills.read.stability, "wrong answer should reduce stability");
  assert.equal(p2.nextDueAt, wrongAt + DAY_MS, "missed word should come back the next day");
});

await test("same-moment duplicate reviews keep the worst grade", () => {
  const good = { at: T0, lang: "en", concept: "w:sun", skill: "read", outcome: "right", test: "recall" };
  const wrong = { at: T0, lang: "en", concept: "w:sun", skill: "read", outcome: "wrong", test: "recall" };
  const p = computeWordProgress("w:sun", [good, wrong], T0);
  assert.equal(p.skills.read.lastGrade, "again");
});

// 3. Review dates
await test("review date transitions from not-due to due when time advances", () => {
  const r1 = { at: T0, lang: "en", concept: "w:water", skill: "read", outcome: "right", test: "recall" };
  const before = computeWordProgress("w:water", [r1], T0);
  assert.equal(isWordDue(before, T0), false);
  assert.equal(isWordDue(before, before.nextDueAt - 1), false);
  assert.equal(isWordDue(before, before.nextDueAt), true);
  assert.equal(isWordDue(before, before.nextDueAt + DAY_MS), true);
});

// 4. Progress surviving an app restart
await test("progress and completed lessons survive a simulated app restart", async () => {
  const backingKV = makeMemoryKV();

  // Session 1: learner finishes lesson and answers quiz questions.
  const store1 = createProgressStore(backingKV);
  await store1.addEvidence([
    { at: T0, lang: "en", concept: "w:water", skill: "read", outcome: "right", test: "recall", lessonId: "lesson-1" },
    { at: T0 + 1000, lang: "en", concept: "w:tea", skill: "read", outcome: "wrong", test: "pick", lessonId: "lesson-1" },
  ]);
  await store1.markLessonCompleted("lesson-1", 1, 2, T0 + 2000);

  // Confirm raw JSON was actually persisted under STORAGE_KEY.
  assert.ok(backingKV.map.has(STORAGE_KEY), "data must be written to storage");

  // Session 2: brand new store instance simulating closing & reopening the app.
  const store2 = createProgressStore(backingKV);
  const all = await store2.getAllWordProgress(T0 + 5000);
  const completed = await store2.getCompletedLessons();

  assert.equal(all["w:water"].correctReviews, 1);
  assert.equal(all["w:water"].skills.read.lastGrade, "good");
  assert.equal(all["w:tea"].correctReviews, 0);
  assert.equal(all["w:tea"].skills.read.lastGrade, "again");
  assert.ok(all["w:water"].nextDueAt > T0);
  assert.equal(completed["lesson-1"].score, 1);
  assert.equal(completed["lesson-1"].total, 2);
});

await test("corrupted storage falls back safely to empty progress", async () => {
  const kv = makeMemoryKV(new Map([[STORAGE_KEY, "{not valid json"]]));
  const store = createProgressStore(kv);
  const data = await store.load();
  assert.equal(data.version, 1);
  assert.deepEqual(data.evidence, []);
  assert.deepEqual(data.completedLessons, {});
});

console.log(`\nAll ${passed} study tests passed!`);
