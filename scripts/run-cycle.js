#!/usr/bin/env node
// Deterministic cycle runner. Omega wakes this every 30 minutes during the
// >=6h unattended run (12 cycles). State lives on disk: kill it mid-run
// (pull-the-plug) and the next start resumes from the last saved cycle.
import { join } from "node:path";
import { loadState, saveState, appendLog } from "../src/state.js";
import { createQuota } from "../src/quota.js";
import { fetchIssues, fetchQualityGate } from "../src/sonar.js";
import { runCycle } from "../src/crew.js";

const projectKey = process.env.SONAR_PROJECT_KEY ?? "dellairdrop_tech-debt-night-crew";
const statePath = join(process.cwd(), "runs", "state.json");
const runsDir = join(process.cwd(), "runs");
const fallback = { cycle: 0, quota: createQuota(), lastGate: null, history: [] };

const state = await loadState(statePath, fallback);
const log = (line) => appendLog(runsDir, line).then(() => console.log(line));

let issues = [];
let gate = "UNKNOWN";
try {
  [issues, gate] = await Promise.all([
    fetchIssues(projectKey),
    fetchQualityGate(projectKey),
  ]);
} catch (err) {
  await log(`sonar unreachable (${err.message}); deterministic cycle with no issues`);
}

const next = await runCycle({ state, issues, gate, modelCall: null, log });
await saveState(statePath, next);
await log(`state saved cycle=${next.cycle} (resume-safe)`);
