import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { scanRepo, classify } from "../src/scanner.mjs";
import { runCrew } from "../src/crew.mjs";

const sample = path.resolve("sample/skill-buzz-sample");

test("scanner finds planted issues and classifies safe vs human", async () => {
  const scan = await scanRepo(sample);
  assert.ok(scan.issueCount >= 3);
  const c = classify(scan);
  assert.ok(c.safeCount >= 1, "trailing whitespace / final newline are safe");
  assert.ok(c.needsHumanCount >= 1, "TODO/console.log need a human");
});

test("crew runs both Omega agents, writes report + log, real target untouched", async () => {
  const before = await readFile(path.join(sample, "src/gigs.js"), "utf8");
  const outDir = await mkdtemp(path.join(tmpdir(), "night-crew-"));
  const { reportPath, logPath, state } = await runCrew({ target: sample, outDir, durationMs: 0 });
  const report = await readFile(reportPath, "utf8");
  assert.match(report, /Morning Report/);
  assert.match(report, /real repo was not touched/);
  const log = await readFile(logPath, "utf8");
  for (const e of ["crew.started", "watcher.done", "reporter.done", "crew.finished"]) assert.ok(log.includes(e), e);
  assert.ok(state.steps.watcher.traceId, "Omega trace id recorded");
  assert.equal(await readFile(path.join(sample, "src/gigs.js"), "utf8"), before);
});

test("pull-the-plug: resume skips finished steps", async () => {
  const outDir = await mkdtemp(path.join(tmpdir(), "night-crew-"));
  await runCrew({ target: sample, outDir, durationMs: 0 });
  const events = [];
  await runCrew({ target: sample, outDir, durationMs: 0, resume: true, onEvent: (r) => events.push(r.event) });
  assert.ok(events.includes("crew.resumed"));
  assert.ok(events.includes("watcher.skipped-resume"));
  assert.ok(events.includes("reporter.skipped-resume"));
});
