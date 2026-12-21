import { cp, lstat, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import os from "node:os";
const run = promisify(execFile);
// Never resolve the Tirion binary through PATH or a relative env value:
// a writable PATH entry could substitute another executable. Only an
// absolute TIRION_BIN override or the known per-user install is used.
const envBin = process.env.TIRION_BIN;
const TIRION = envBin && path.isAbsolute(envBin) ? envBin : path.join(os.homedir(), ".local/bin/tirion");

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
  const fixedRoot = path.resolve(fixedDir);
  for (const rel of [...new Set(classification.safe.map((i) => i.file))]) {
    // A stale or tampered classification must never write outside the copy,
    // and a symlinked file in the copy must never redirect the write to
    // the real repo. Skip anything that is not a regular file inside it.
    const full = path.resolve(fixedRoot, rel);
    if (!full.startsWith(fixedRoot + path.sep)) continue;
    let info;
    try { info = await lstat(full); } catch { continue; }
    if (info.isSymbolicLink() || !info.isFile()) continue;
    const before = await readFile(full, "utf8");
    let after = before.split("\n").map((l) => {
      let end = l.length;
      while (end > 0 && (l[end - 1] === " " || l[end - 1] === "\t")) end--;
      return l.slice(0, end);
    }).join("\n");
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
    tirion = { status: "unavailable", detail: String(e?.message ?? e).slice(0, 300) };
  }
  return { fixedDir, changedFiles: changed, tirion };
}
