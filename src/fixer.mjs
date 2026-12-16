import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
const run = promisify(execFile);
import { existsSync } from "node:fs";
import os from "node:os";
const TIRION = process.env.TIRION_BIN || (existsSync(path.join(os.homedir(), ".local/bin/tirion")) ? path.join(os.homedir(), ".local/bin/tirion") : "tirion");

/**
 * Prepares safe fixes in a COPY of the target. The real repo is never touched.
 * If Tirion CLI + a configured model provider are available, Tirion is asked
 * (headless) to review the safe-fix list; otherwise this is logged honestly
 * as proposal-only. Tirion output is never applied automatically.
 */
export async function prepareSafeFixes(target, classification, outDir) {
  const fixedDir = path.join(outDir, "fixed-copy");
  await mkdir(outDir, { recursive: true });
  await cp(target, fixedDir, { recursive: true, filter: (s) => !s.includes("node_modules") && !s.includes(".git") });
  const changed = [];
  for (const rel of [...new Set(classification.safe.map((i) => i.file))]) {
    const full = path.join(fixedDir, rel);
    const before = await readFile(full, "utf8");
    let after = before.split("\n").map((l) => l.replace(/[ \t]+$/, "")).join("\n");
    if (after.length && !after.endsWith("\n")) after += "\n";
    if (after !== before) { await writeFile(full, after); changed.push(rel); }
  }
  let tirion = { status: "not-run", detail: "Tirion review not attempted" };
  try {
    const { stdout } = await run(TIRION, ["--version"], { timeout: 15000 });
    tirion = { status: "installed-no-provider-check", detail: stdout.trim() };
    if (process.env.NIGHT_CREW_TIRION_REVIEW === "1") {
      const prompt = `Review these safe tidy-up files and say if each is safe: ${changed.join(", ") || "none"}. Do not edit files.`;
      const res = await run(TIRION, ["--prompt", prompt, "--format", "result-json"], { timeout: 300000, cwd: fixedDir });
      tirion = { status: "reviewed", detail: res.stdout.slice(0, 2000) };
    }
  } catch (e) {
    tirion = { status: "unavailable", detail: String(e.message).slice(0, 300) };
  }
  return { fixedDir, changedFiles: changed, tirion };
}
