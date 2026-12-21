import { lstat, readdir, readFile } from "node:fs/promises";
import path from "node:path";

const SKIP = new Set(["node_modules", ".git", "runs", "coverage", "dist"]);
const CODE = /\.(mjs|cjs|js|jsx|ts|tsx|json|md|yml|yaml)$/;
const SECRET = /(api[_-]?key|secret|password|token)\s*[:=]\s*["'][^"']{8,}["']/i;

export async function listFiles(root, base = root, out = []) {
  for (const name of await readdir(root)) {
    if (SKIP.has(name)) continue;
    const full = path.join(root, name);
    // lstat (not stat): never follow symlinks out of the target repo, and a
    // broken symlink or symlink loop must not crash or hang the whole scan.
    const s = await lstat(full);
    if (s.isSymbolicLink()) continue;
    if (s.isDirectory()) await listFiles(full, base, out);
    else if (s.isFile() && CODE.test(name)) out.push(path.relative(base, full));
  }
  return out.sort();
}

/** Read-only scan. Never returns secret values, only their location. */
export async function scanRepo(target) {
  const files = await listFiles(target);
  const issues = [];
  for (const rel of files) {
    const text = await readFile(path.join(target, rel), "utf8");
    const lines = text.split("\n");
    lines.forEach((line, i) => {
      const at = { file: rel, line: i + 1 };
      // A TODO line can also carry a secret; never copy its text into the
      // report/log in that case (the possible-secret issue stays redacted).
      if (/\b(TODO|FIXME|XXX)\b/.test(line)) issues.push({ ...at, kind: "todo", severity: "low", safe: false, detail: SECRET.test(line) ? "TODO/FIXME (detail redacted: possible secret on this line)" : line.trim().slice(0, 120) });
      if (/console\.(log|debug)\(/.test(line) && !rel.includes("test")) issues.push({ ...at, kind: "console-log", severity: "low", safe: false, detail: "console statement in non-test code" });
      if (line.endsWith(" ") || line.endsWith("\t")) issues.push({ ...at, kind: "trailing-whitespace", severity: "info", safe: true, detail: "trailing whitespace" });
      if (SECRET.test(line)) issues.push({ ...at, kind: "possible-secret", severity: "high", safe: false, detail: "possible hard-coded secret (value redacted)" });
      if (line.length > 160) issues.push({ ...at, kind: "long-line", severity: "info", safe: false, detail: `${line.length} chars` });
    });
    if (text.length && !text.endsWith("\n")) issues.push({ file: rel, line: lines.length, kind: "no-final-newline", severity: "info", safe: true, detail: "file does not end with a newline" });
    if (lines.length > 600) issues.push({ file: rel, line: 1, kind: "large-file", severity: "low", safe: false, detail: `${lines.length} lines` });
  }
  const byKind = {};
  for (const i of issues) byKind[i.kind] = (byKind[i.kind] ?? 0) + 1;
  return { target, filesScanned: files.length, issueCount: issues.length, byKind, issues };
}

export function classify(scan) {
  const safe = scan.issues.filter((i) => i.safe);
  const needsHuman = scan.issues.filter((i) => !i.safe);
  return {
    safeCount: safe.length,
    needsHumanCount: needsHuman.length,
    safe,
    needsHuman: needsHuman.slice(0, 50),
    verdict: needsHuman.some((i) => i.severity === "high")
      ? "Human must look first: possible secret found."
      : "Safe tidy-ups can be prepared automatically; the rest needs a human decision.",
  };
}
