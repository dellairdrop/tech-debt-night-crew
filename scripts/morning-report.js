#!/usr/bin/env node
import { join } from "node:path";
import { loadState } from "../src/state.js";
import { createQuota } from "../src/quota.js";
import { morningReport } from "../src/crew.js";

const state = await loadState(join(process.cwd(), "runs", "state.json"), {
  cycle: 0, quota: createQuota(), lastGate: null, history: [],
});
console.log(morningReport(state));
