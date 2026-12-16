# Night Shift submission checklist — Skill Buzz Night Crew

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
- [x] MIT license, README, .gitignore, no secrets in repo

## Pending — needs Raj / accounts (secure route only, never keys in chat)
- [ ] **Tirion model provider**: Tirion is free but needs Raj's own model
      provider (API key or subscription) or a local model.
      Raj runs `tirion auth login --setup` himself and enters credentials
      in Tirion's own flow. Then build/fix work can genuinely be done
      *with Tirion* and shown in the demo video. Until then Tirion usage
      is install + detection only — do not claim more.
- [ ] **Public GitHub repo**: create + push only after Raj approves.
      Local git repo is prepared; nothing pushed yet.
- [ ] **SonarQube Cloud project**: Raj signs in at sonarcloud.io with
      GitHub, creates free public project, fills keys in
      `sonar-project.properties`, adds `SONAR_TOKEN` as GitHub Actions
      secret himself. Then verify quality gate passes on main.
- [ ] **Real LLM for Omega (optional)**: `OMEGA_MODEL` + vendor key in env,
      entered by Raj. Default free local provider already works.
- [ ] **6-hour unattended run**: `npm run night-shift` on 21–22 Dec,
      keep the timestamped `run-log.jsonl` as proof. Not done yet —
      only short proof runs exist so far.
- [ ] **Demo video ≤3 min**: Tirion building, agents running, pull-the-plug.
- [ ] **Feedback form** on submission + final submit before 23 Dec 11:59 PM IST.
- [ ] Star Omega on GitHub (HomeView draw) — Raj's account action.
