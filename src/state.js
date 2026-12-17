import { mkdir, readFile, writeFile, appendFile } from "node:fs/promises";
import { dirname, join } from "node:path";

// Crash-safe state: every cycle persists to disk before doing model work,
// so pull-the-plug resume reads the last completed cycle.
export async function loadState(path, fallback) {
  try {
    return JSON.parse(await readFile(path, "utf8"));
  } catch {
    return structuredClone(fallback);
  }
}

export async function saveState(path, state) {
  await mkdir(dirname(path), { recursive: true });
  const tmp = `${path}.tmp`;
  await writeFile(tmp, JSON.stringify(state, null, 2) + "\n");
  const { rename } = await import("node:fs/promises");
  await rename(tmp, path);
}

export async function appendLog(runsDir, line, date = new Date()) {
  await mkdir(runsDir, { recursive: true });
  const file = join(runsDir, `${date.toISOString().slice(0, 10)}.log`);
  await appendFile(file, `${date.toISOString()} ${line}\n`);
  return file;
}
