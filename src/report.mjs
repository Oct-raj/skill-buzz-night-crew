export function morningReport({ startedAt, finishedAt, target, scan, classification, fixes, runLogPath, modelLabel }) {
  const top = classification.needsHuman.slice(0, 10)
    .map((i) => `- **${i.severity}** ${i.kind} — \`${i.file}:${i.line}\` ${i.detail}`).join("\n") || "- Nothing needs a human today.";
  const kinds = Object.entries(scan.byKind).map(([k, v]) => `| ${k} | ${v} |`).join("\n") || "| none | 0 |";
  return `# ☀️ Morning Report — Skill Buzz Night Crew

Good morning Raj. While you slept, the crew checked the code.

- **Shift:** ${startedAt} → ${finishedAt}
- **Checked:** \`${target}\` (${scan.filesScanned} files)
- **Model:** ${modelLabel}
- **Run log:** \`${runLogPath}\`

## What we found (${scan.issueCount} issues)

| Kind | Count |
|---|---|
${kinds}

## What we prepared safely
${fixes.changedFiles.length ? fixes.changedFiles.map((f) => `- Tidied copy of \`${f}\` (trailing spaces / final newline) — in the run folder, **your real repo was not touched**`).join("\n") : "- No safe tidy-ups were needed."}
- Tirion: ${fixes.tirion.status} — ${fixes.tirion.detail}

## What needs you
${top}

**Verdict:** ${classification.verdict}

Nothing was merged, pushed or sent anywhere. You decide what happens next.
`;
}
