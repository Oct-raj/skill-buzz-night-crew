import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { scanRepo, classify } from "../src/scanner.mjs";
import { prepareSafeFixes } from "../src/fixer.mjs";
import { runCrew } from "../src/crew.mjs";

const sample = path.resolve("sample/demo-repo");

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

test("scanner does not follow symlinks out of the target and redacts secret TODO lines", async () => {
  const root = await mkdtemp(path.join(tmpdir(), "night-crew-scan-"));
  const target = path.join(root, "repo");
  await mkdir(target);
  const planted = ["abcd", "1234", "efgh", "5678"].join("");
  const outsideValue = ["outside", "secret", "value"].join("-");
  await writeFile(path.join(target, "real.js"), `// TODO rotate token = "${planted}"\n`);
  await writeFile(path.join(root, "outside.js"), `const password = "${outsideValue}";\n`);
  await symlink(path.join(root, "outside.js"), path.join(target, "link.js"));
  await symlink(path.join(root, "missing.js"), path.join(target, "broken.js"));
  const scan = await scanRepo(target);
  assert.equal(scan.filesScanned, 1, "only the real file inside the target is scanned");
  assert.ok(scan.issues.every((i) => !i.detail.includes(planted)), "secret value never copied into issue detail");
  assert.ok(scan.issues.every((i) => !i.detail.includes(outsideValue)), "symlinked outside file is not read");
});

test("fixer never writes outside the fixed copy", async () => {
  const outDir = await mkdtemp(path.join(tmpdir(), "night-crew-fix-"));
  const outside = path.join(outDir, "outside.txt");
  await writeFile(outside, "keep me   \n");
  const fixes = await prepareSafeFixes(sample, { safe: [{ file: "../outside.txt" }] }, outDir);
  assert.deepEqual(fixes.changedFiles, []);
  assert.equal(await readFile(outside, "utf8"), "keep me   \n");
});
