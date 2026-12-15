import { test } from "node:test";
import assert from "node:assert/strict";
import { QUESTIONS, score, complete } from "./scoring.js";

const all = (v) => Object.fromEntries(QUESTIONS.map((q) => [q.id, v]));
const withYes = (n) => Object.fromEntries(QUESTIONS.map((q, i) => [q.id, i < n]));

test("ten questions, matching the guide", () => {
  assert.equal(QUESTIONS.length, 10);
});

test("band boundaries follow the guide: 8-10, 5-7, 0-4", () => {
  const expect = { 0: "0-4", 4: "0-4", 5: "5-7", 7: "5-7", 8: "8-10", 10: "8-10" };
  for (const [n, key] of Object.entries(expect))
    assert.equal(score(withYes(Number(n))).band.key, key, `${n} yes`);
});

test("all yes has no gaps, all no has ten", () => {
  assert.equal(score(all(true)).gaps.length, 0);
  assert.equal(score(all(false)).gaps.length, 10);
});

test("missing or non-boolean answers count as no", () => {
  const r = score({ monthEnd: true, jobs: "yes" });
  assert.equal(r.yes, 1);
});

test("pricing gaps come first", () => {
  const r = score(all(false));
  assert.equal(r.gaps[0].area, "pricing");
  assert.equal(r.gapAreas[0], "pricing");
});

test("complete() needs a boolean for every question", () => {
  assert.equal(complete(all(false)), true);
  assert.equal(complete({ monthEnd: true }), false);
});
