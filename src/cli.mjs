#!/usr/bin/env node
import path from "node:path";
import { runCrew } from "./crew.mjs";

const args = process.argv.slice(2);
const get = (name, fallback) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : fallback; };
const target = path.resolve(get("--target", "sample/skill-buzz-sample"));
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const outDir = path.resolve(get("--out", `runs/${stamp}`));
const hours = Number(get("--hours", "0"));
const minutes = Number(get("--minutes", "0"));
const heartbeatMs = Number(get("--heartbeat-seconds", "1800")) * 1000;
const resume = args.includes("--resume");

const { reportPath, logPath } = await runCrew({
  target, outDir, resume, heartbeatMs,
  durationMs: (hours * 60 + minutes) * 60 * 1000,
  onEvent: (row) => console.log(`[${row.at}] ${row.event}`),
});
console.log(`\nMorning Report: ${reportPath}\nRun log: ${logPath}`);
