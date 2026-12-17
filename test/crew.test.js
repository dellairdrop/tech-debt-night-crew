import test from "node:test";
import assert from "node:assert/strict";
import { runCycle, morningReport } from "../src/crew.js";
import { createQuota } from "../src/quota.js";
import { classifyIssue } from "../src/sonar.js";

const issues = [
  { key: "A1", rule: "javascript:S1481", severity: "MINOR" },
  { key: "A2", rule: "javascript:S1854", severity: "MAJOR" },
  { key: "B1", rule: "javascript:S2077", severity: "BLOCKER" },
];

test("only safe mechanical issues go to Tirion", () => {
  assert.equal(classifyIssue(issues[0]).action, "tirion-fix");
  assert.equal(classifyIssue(issues[2]).action, "report-only");
});

test("cycle respects quota and records history", async () => {
  const logs = [];
  const state = { cycle: 0, quota: createQuota(), lastGate: null, history: [] };
  const next = await runCycle({
    state, issues, gate: "OK",
    modelCall: async () => "fixed",
    log: async (l) => logs.push(l),
  });
  assert.equal(next.cycle, 1);
  assert.equal(next.quota.used, 2);
  assert.match(morningReport(next), /Cycles completed: 1/);
  assert.ok(logs.some((l) => l.includes("gate=OK")));
});

test("cycle at cap runs deterministic-only, never crashes", async () => {
  const quota = { ...createQuota(), used: 45 };
  const state = { cycle: 11, quota, lastGate: "OK", history: [] };
  const next = await runCycle({
    state, issues, gate: "OK",
    modelCall: async () => { throw new Error("must not be called"); },
    log: async () => {},
  });
  assert.equal(next.cycle, 12);
  assert.equal(next.quota.used, 45);
});
