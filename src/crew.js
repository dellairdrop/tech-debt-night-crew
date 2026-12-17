import { canSpend, rollQuota, spend, MAX_PER_CYCLE } from "./quota.js";
import { planCycle } from "./sonar.js";

// One 30-minute cycle: deterministic work first (SonarQube read, plan, log),
// model work only inside the quota cap (max 3 requests per cycle).
export async function runCycle({ state, issues, gate, modelCall, log }) {
  const quota = rollQuota(state.quota);
  const plan = planCycle(issues);
  const cycle = state.cycle + 1;
  await log(
    `cycle=${cycle} gate=${gate} issues=${issues.length} safe=${plan.safe.length} reportOnly=${plan.reportOnly.length} quota=${quota.used}/${quota.cap}`,
  );

  let nextQuota = quota;
  const fixes = [];
  for (const issue of plan.safe.slice(0, MAX_PER_CYCLE)) {
    if (!canSpend(nextQuota)) {
      await log(`cycle=${cycle} quota cap hit, deterministic-only mode`);
      break;
    }
    nextQuota = spend(nextQuota);
    const result = modelCall ? await modelCall(issue) : "queued-for-tirion";
    fixes.push({ key: issue.key, rule: issue.rule, result });
    await log(`cycle=${cycle} fix ${issue.key} ${issue.rule} -> ${result}`);
  }

  return {
    ...state,
    cycle,
    quota: nextQuota,
    lastGate: gate,
    history: [...state.history, { cycle, gate, safe: plan.safe.length, fixes }],
  };
}

export function morningReport(state) {
  const fixes = state.history.flatMap((h) => h.fixes);
  const lines = [
    "# Morning report — tech debt night crew",
    "",
    `- Cycles completed: ${state.cycle}`,
    `- Last quality gate: ${state.lastGate ?? "UNKNOWN"}`,
    `- Model requests used today (UTC): ${state.quota.used}/${state.quota.cap}`,
    `- Safe fixes handed to Tirion: ${fixes.length}`,
    "",
    ...fixes.map((f) => `- ${f.key} (${f.rule}): ${f.result}`),
    "",
  ];
  return lines.join("\n");
}
