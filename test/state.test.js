import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadState, saveState, appendLog } from "../src/state.js";

test("state survives save/load (pull-the-plug resume)", async () => {
  const dir = await mkdtemp(join(tmpdir(), "crew-"));
  const path = join(dir, "state.json");
  await saveState(path, { cycle: 3, quota: { day: "2026-12-17", used: 9, cap: 45 } });
  const loaded = await loadState(path, { cycle: 0 });
  assert.equal(loaded.cycle, 3);
  assert.equal(loaded.quota.used, 9);
});

test("missing state falls back cleanly", async () => {
  const loaded = await loadState("/nonexistent/state.json", { cycle: 0 });
  assert.equal(loaded.cycle, 0);
});

test("log appends with timestamp", async () => {
  const dir = await mkdtemp(join(tmpdir(), "crew-log-"));
  const file = await appendLog(dir, "cycle=1 gate=OK");
  assert.match(file, /\.log$/);
});
