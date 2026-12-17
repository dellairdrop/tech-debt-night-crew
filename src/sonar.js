// SonarQube Cloud public API (no token needed for public projects).
const BASE = "https://sonarcloud.io/api";

export async function fetchIssues(projectKey, fetchImpl = fetch) {
  const url = `${BASE}/issues/search?componentKeys=${encodeURIComponent(projectKey)}&resolved=false&ps=100`;
  const res = await fetchImpl(url);
  if (!res.ok) throw new Error(`SonarQube issues HTTP ${res.status}`);
  const body = await res.json();
  return body.issues ?? [];
}

export async function fetchQualityGate(projectKey, fetchImpl = fetch) {
  const url = `${BASE}/qualitygates/project_status?projectKey=${encodeURIComponent(projectKey)}`;
  const res = await fetchImpl(url);
  if (!res.ok) throw new Error(`SonarQube gate HTTP ${res.status}`);
  const body = await res.json();
  return body.projectStatus?.status ?? "UNKNOWN";
}

// Safe = mechanical, low-risk rules Tirion may fix unattended.
const SAFE_RULES = new Set([
  "javascript:S1481", // unused local variable
  "javascript:S1854", // useless assignment
  "javascript:S1128", // unused import
  "typescript:S1481",
  "typescript:S1854",
  "typescript:S1128",
]);

export function classifyIssue(issue) {
  const safe = SAFE_RULES.has(issue.rule) && issue.severity !== "BLOCKER";
  return { ...issue, safe, action: safe ? "tirion-fix" : "report-only" };
}

export function planCycle(issues) {
  const classified = issues.map(classifyIssue);
  return {
    safe: classified.filter((i) => i.safe),
    reportOnly: classified.filter((i) => !i.safe),
  };
}
