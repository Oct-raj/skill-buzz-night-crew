# 🌙 NightCrew

**Drop any repo in. Sleep. Wake up to a Morning Report.**

Two AI agents work the night shift on your code — any repository, not one
app — and hand you a safe, honest Morning Report in the morning.

Built for the [WeMakeDevs Night Shift hackathon](https://www.wemakedevs.org/hackathons/nightshift)
(17–23 Dec 2026) with **Tirion** (Sonar's coding agent), **Omega**
(Future AGI's agent framework) and **SonarQube**.

Every developer knows the boring job nobody does at night: checking the
codebase for small problems before they grow. NightCrew does it unattended
on **any repo you point it at** — safely. It was born on Raj's own
Skill Buzz codebase, but nothing in it is tied to that app: one flag,
`--target /path/to/any/repo`, and the crew works your project instead.

## The crew

| Agent | Job | Safety rule |
|---|---|---|
| **Watcher** | Scans the repo (TODOs, console logs, possible secrets, tidy-ups), classifies every issue | Read-only. Secret values are never printed, only their location |
| **Fixer/Reporter** | Prepares safe tidy-ups in a **copy**, asks Tirion to review when configured, writes the Morning Report | Real repo is never touched. Nothing is merged or pushed |

Both agents run on **Omega** (`@future-agi/omega-core`, `runAgent` + tools,
with trace IDs in the run log). Progress is checkpointed to `state.json`
after every step, so a crash or power cut resumes where it left off
(pull-the-plug test included).

## Honest model note

By default the crew uses a **free local rule-based provider** inside Omega —
no API key, no cost, deterministic. Omega's runtime, tools and traces are
real; the planner is local rules, and every log/report says so.
To use a real LLM instead:

```bash
OMEGA_MODEL=openai:gpt-4o-mini OPENAI_API_KEY=... npm start
```

## Run it

```bash
npm install
npm test          # 3 tests: scanner, full crew, pull-the-plug resume
npm run demo      # one shift on the sample fixture, writes a Morning Report
npm run night-shift   # real 6-hour unattended shift, heartbeat every 30 min
node src/cli.mjs --target /path/to/real/repo --hours 6
node src/cli.mjs --out runs/<id> --resume   # resume after a crash
```

Output per run (`runs/<timestamp>/`): `MORNING-REPORT.md`, `run-log.jsonl`
(timestamped proof of the unattended run), `state.json`, `fixed-copy/`.

## Tirion + SonarQube

- **Tirion CLI** runs on a **free local model** — llama.cpp serving
  Qwen3-1.7B on `127.0.0.1:9931`, no account or API key
  (`scripts/start-local-model.sh`, config in `tirion-settings.toml`).
  Proof: `runs/tirion-local-proof/PROOF.md` (Tirion read a real source
  file through its tools, $0). With the server up and
  `NIGHT_CREW_TIRION_REVIEW=1`, the Fixer asks Tirion headlessly
  (`tirion --prompt ... --format result-json`) to review the safe-fix
  list. Tirion's output is reported, never auto-applied.
- **SonarQube Cloud**: project **NightCrew** is live (free, public repo,
  first automatic analysis 20 Dec 2026):
  https://sonarcloud.io/summary/overall?id=Oct-raj_skill-buzz-night-crew&branch=main
  The project key keeps the original repo slug so the quality-gate
  history and links never break. `.github/workflows/sonarqube.yml` +
  `sonar-project.properties` carry the real keys; main must pass the
  event quality gate (never weakened).

See `docs/SETUP-CHECKLIST.md` for the exact account steps and what is
proven vs pending.

## License

MIT © Raj Kumar
