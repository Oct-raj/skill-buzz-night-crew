import { appendFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { runAgent, tool } from "@future-agi/omega-core";
import { scanRepo, classify } from "./scanner.mjs";
import { prepareSafeFixes } from "./fixer.mjs";
import { morningReport } from "./report.mjs";
import { createRuleProvider } from "./provider.mjs";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function runCrew({ target, outDir, durationMs = 0, heartbeatMs = 30 * 60 * 1000, resume = false, onEvent = () => {} }) {
  await mkdir(outDir, { recursive: true });
  const logPath = path.join(outDir, "run-log.jsonl");
  const statePath = path.join(outDir, "state.json");
  let state = { steps: {}, startedAt: new Date().toISOString() };
  if (resume) {
    try {
      const parsed = JSON.parse(await readFile(statePath, "utf8"));
      if (parsed && typeof parsed === "object" && parsed.steps && typeof parsed.steps === "object") state = parsed;
    } catch {
      // No readable prior state (first run, or the plug was pulled mid-write):
      // start fresh instead of crashing the resumed shift.
    }
    // A step recorded without its result is not done: re-run it rather than
    // dereferencing missing scan/fixes/report data later.
    if (state.steps.watcher && (!state.steps.watcher.scan || !state.steps.watcher.classification)) {
      delete state.steps.watcher;
      delete state.steps.reporter;
    }
    if (state.steps.reporter && !state.steps.reporter.reportPath) delete state.steps.reporter;
  }
  const log = async (event, data = {}) => {
    const row = { at: new Date().toISOString(), event, ...data };
    await appendFile(logPath, JSON.stringify(row) + "\n");
    onEvent(row);
  };
  const save = () => writeFile(statePath, JSON.stringify(state, null, 2));
  const modelLabel = process.env.OMEGA_MODEL
    ? `Omega + ${process.env.OMEGA_MODEL} (real LLM, key from env)`
    : "Omega runtime + free local rule-based provider (no API key, no cost)";

  await log(resume ? "crew.resumed" : "crew.started", { target, modelLabel, doneSteps: Object.keys(state.steps) });

  // Agent 1 — Watcher (Omega): scan + classify via tools
  if (!state.steps.watcher) {
    let scan, classification;
    const scanTool = tool({ name: "scan_repo", description: "Read-only scan of the target repo", inputSchema: {},
      execute: async () => { scan = await scanRepo(target); return { filesScanned: scan.filesScanned, issueCount: scan.issueCount, byKind: scan.byKind }; } });
    const classifyTool = tool({ name: "classify_issues", description: "Split issues into safe tidy-ups vs needs-human", inputSchema: {},
      execute: async () => { if (!scan) throw new Error("scan_repo must run before classify_issues"); classification = classify(scan); return { safeCount: classification.safeCount, needsHumanCount: classification.needsHumanCount, verdict: classification.verdict }; } });
    const plan = [{ tool: "scan_repo" }, { tool: "classify_issues" }];
    const provider = createRuleProvider(plan, "Watcher done: repo scanned and issues classified.");
    const agent = { name: "Watcher", instructions: "Scan the repo with scan_repo, then classify_issues. Never edit files.", model: provider.id, tools: [scanTool, classifyTool] };
    const result = process.env.OMEGA_MODEL
      ? await runAgent({ ...agent, model: process.env.OMEGA_MODEL }, `Scan ${target} and classify the issues.`)
      : await runAgent(agent, `Scan ${target} and classify the issues.`, { providers: [provider] });
    if (!scan || !classification) throw new Error("Watcher agent finished without running scan/classify tools; not marking the step done.");
    state.steps.watcher = { scan, classification, traceId: result.traceId, toolCalls: (result.toolResults ?? []).length };
    await save();
    await log("watcher.done", { issueCount: scan.issueCount, traceId: result.traceId });
  } else await log("watcher.skipped-resume");

  // Agent 2 — Fixer/Reporter (Omega): prepare safe fixes in a copy + morning report
  if (!state.steps.reporter) {
    const { scan, classification } = state.steps.watcher;
    let fixes, reportPath;
    const fixTool = tool({ name: "prepare_safe_fixes", description: "Apply safe tidy-ups to a copy, never the real repo", inputSchema: {},
      execute: async () => { fixes = await prepareSafeFixes(target, classification, outDir); return { changedFiles: fixes.changedFiles, tirion: fixes.tirion.status }; } });
    const reportTool = tool({ name: "write_morning_report", description: "Write the Morning Report markdown", inputSchema: {},
      execute: async () => {
        if (!fixes) throw new Error("prepare_safe_fixes must run before write_morning_report");
        reportPath = path.join(outDir, "MORNING-REPORT.md");
        await writeFile(reportPath, morningReport({ startedAt: state.startedAt, finishedAt: new Date().toISOString(), target, scan, classification, fixes, runLogPath: logPath, modelLabel }));
        return { reportPath };
      } });
    const plan = [{ tool: "prepare_safe_fixes" }, { tool: "write_morning_report" }];
    const provider = createRuleProvider(plan, "Reporter done: safe fixes prepared in a copy and Morning Report written.");
    const agent = { name: "FixerReporter", instructions: "Prepare safe fixes in a copy with prepare_safe_fixes, then write_morning_report. Never touch the real repo, never merge or push.", model: provider.id, tools: [fixTool, reportTool] };
    const result = process.env.OMEGA_MODEL
      ? await runAgent({ ...agent, model: process.env.OMEGA_MODEL }, "Prepare safe fixes and write the Morning Report.")
      : await runAgent(agent, "Prepare safe fixes and write the Morning Report.", { providers: [provider] });
    if (!fixes || !reportPath) throw new Error("Reporter agent finished without preparing fixes and writing the report; not marking the step done.");
    state.steps.reporter = { fixes: { changedFiles: fixes.changedFiles, tirion: fixes.tirion }, reportPath, traceId: result.traceId };
    await save();
    await log("reporter.done", { reportPath, traceId: result.traceId });
  } else await log("reporter.skipped-resume");

  // Unattended heartbeat: stay on shift, re-scan periodically, log proof of life.
  // Guard the timers: NaN/zero/negative values would otherwise busy-loop
  // re-scanning for the whole shift (or never end it).
  const shiftMs = Number.isFinite(durationMs) && durationMs > 0 ? durationMs : 0;
  const beatMs = Number.isFinite(heartbeatMs) && heartbeatMs > 0 ? heartbeatMs : 30 * 60 * 1000;
  const shiftStart = Date.now();
  let beat = 0;
  while (Date.now() - shiftStart < shiftMs) {
    await sleep(Math.min(beatMs, shiftMs - (Date.now() - shiftStart)));
    beat++;
    const scan = await scanRepo(target);
    await log("heartbeat", { beat, elapsedMs: Date.now() - shiftStart, issueCount: scan.issueCount });
    state.heartbeats = beat; await save();
  }

  await log("crew.finished", { heartbeats: beat });
  return { logPath, reportPath: state.steps.reporter.reportPath, state };
}
