#!/usr/bin/env node
import path from "node:path";
import { runCrew } from "./crew.mjs";

const args = process.argv.slice(2);
const get = (name, fallback) => {
  const i = args.indexOf(name);
  const value = i >= 0 ? args[i + 1] : undefined;
  return value && !value.startsWith("--") ? value : fallback;
};
const num = (name, fallback) => {
  const value = Number(get(name, String(fallback)));
  return Number.isFinite(value) && value >= 0 ? value : fallback;
};
const target = path.resolve(get("--target", "sample/demo-repo"));
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const outDir = path.resolve(get("--out", `runs/${stamp}`));
const hours = num("--hours", 0);
const minutes = num("--minutes", 0);
const heartbeatMs = (num("--heartbeat-seconds", 1800) || 1800) * 1000;
const resume = args.includes("--resume");

try {
  const { reportPath, logPath } = await runCrew({
    target, outDir, resume, heartbeatMs,
    durationMs: (hours * 60 + minutes) * 60 * 1000,
    onEvent: (row) => console.log(`[${row.at}] ${row.event}`),
  });
  console.log(`\nMorning Report: ${reportPath}\nRun log: ${logPath}`);
} catch (error) {
  console.error(`NightCrew failed: ${error?.message ?? error}`);
  process.exitCode = 1;
}
