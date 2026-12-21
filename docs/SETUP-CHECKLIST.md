# Night Shift submission checklist — NightCrew

Deadline: **23 Dec 2026, 11:59 PM IST**. Rules verified 17 Dec 2026 at
wemakedevs.org/hackathons/nightshift: built with Tirion, agents run on
Omega, public repo + open-source license + README + no secrets, main branch
passes event SonarQube quality gate, agents run unattended ≥6 hours with
log, demo video ≤3 min showing Tirion + agents + pull-the-plug, feedback
form on submit. Faked logs/staged demos = disqualification.

## Proven locally (17 Dec 2026)
- [x] Omega installed (`@future-agi/omega-core` + CLI 1.4.2), keyless echo turn verified
- [x] Two Omega agents (Watcher, Fixer/Reporter) run via `runAgent` + tools, trace IDs logged
- [x] Tests 3/3 pass (`npm test`)
- [x] Demo shift produced a real Morning Report + run log on the sample fixture
- [x] Pull-the-plug: killed mid-shift, `--resume` skipped finished steps, log proves it
- [x] Tirion CLI 0.5.0.983 installed and signature-verified; crew detects it
- [x] **Tirion on a free local model (17 Dec 2026, Raj approved local route)**:
      llama.cpp serving Qwen3-1.7B Q4_K_M on 127.0.0.1:9931, Tirion provider
      `llamacpp` with authentication `none`, `TIRION_OFFLINE=1`. No account,
      no API key, $0. Proof run: Tirion read `src/scanner.mjs` through its
      own tools (2 tool calls, 2 successes) and replied — see
      `runs/tirion-local-proof/PROOF.md`. Slow on CPU (~8.5 min) and the
      small model's review is shallow; claim only that Tirion genuinely
      runs/checks code locally. Start server: `scripts/start-local-model.sh`;
      config template: `tirion-settings.toml` (copy routes into Tirion user
      settings, or trust the workspace file with `/trust`).
- [x] MIT license, README, .gitignore, no secrets in repo

## Pending — needs Raj / accounts (secure route only, never keys in chat)
- [x] **Public GitHub repo**: live at github.com/Oct-raj/skill-buzz-night-crew
      (uploaded 17 Dec 2026 after Raj approved). New local commits are NOT
      pushed yet — push only after Raj approves (browser upload route,
      GitHub App access to this repo not granted).
- [x] **SonarQube Cloud project**: created 20 Dec 2026 (free, public,
      org `oct-raj`, project `Oct-raj_skill-buzz-night-crew`, display
      name NightCrew). First automatic analysis done: Security C
      (2 issues), Reliability D (3 issues), Maintainability A,
      duplications 0.0%. Still to do: fix those 5 issues, add
      `SONAR_TOKEN` GitHub secret for CI analysis, verify the event
      quality gate passes on main. Repo slug intentionally unchanged
      in the rebrand so Sonar/submission links stay valid.
- [ ] **Real LLM for Omega (optional)**: `OMEGA_MODEL` + vendor key in env,
      entered by Raj. Default free local provider already works.
- [ ] **6-hour unattended run**: `npm run night-shift` on 21–22 Dec,
      keep the timestamped `run-log.jsonl` as proof. Not done yet —
      only short proof runs exist so far.
- [ ] **Demo video ≤3 min**: Tirion building, agents running, pull-the-plug.
- [ ] **Feedback form** on submission + final submit before 23 Dec 11:59 PM IST.
- [ ] Star Omega on GitHub (HomeView draw) — Raj's account action.
