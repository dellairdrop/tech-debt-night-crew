import test from "node:test";
import assert from "node:assert/strict";
import { createQuota, canSpend, spend, rollQuota, HARD_CAP } from "../src/quota.js";

test("hard cap stops model calls at 45", () => {
  let q = createQuota("2026-12-17");
  for (let i = 0; i < HARD_CAP; i++) q = spend(q);
  assert.equal(canSpend(q), false);
  assert.throws(() => spend(q), /hard cap/);
});

test("quota rolls over on a new UTC day", () => {
  const q = spend(createQuota("2026-12-17"), 10);
  const rolled = rollQuota(q, new Date("2026-12-18T00:00:01Z"));
  assert.equal(rolled.used, 0);
  assert.equal(rolled.day, "2026-12-18");
});
