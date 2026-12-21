# NightCrew — submission pitch (WeMakeDevs Night Shift)

**Name:** NightCrew
**One line:** Drop any repo in. Sleep. Wake up to a Morning Report.

## Why this name / positioning (20 Dec 2026 rebrand)

Raj's call: the crew is not a Skill Buzz feature — it should handle **any**
project. So the product is simply **NightCrew**, universal by design.
The GitHub repo slug (`skill-buzz-night-crew`) and the SonarQube project
key deliberately stay unchanged: renaming them days before the deadline
would break submission links and the quality-gate history. Judges see the
product name NightCrew everywhere it matters — README, Morning Report,
SonarQube display name, demo.

## The pitch

- **Problem:** Small code problems (TODOs, stray console logs, possible
  secrets, untidy files) grow while nobody is watching — literally, at
  night.
- **Solution:** Two Omega agents work the night shift on **any repository**
  (`--target /path/to/any/repo`): **Watcher** scans and classifies
  (read-only, secret values never printed), **Fixer/Reporter** prepares
  safe tidy-ups in a copy, asks Tirion to review, and writes the
  **Morning Report**. The real repo is never touched, nothing is merged
  or pushed.
- **Built to survive the night:** progress is checkpointed after every
  step; a crash or power cut resumes where it left off (pull-the-plug
  proof in the repo).
- **Honest by default:** free local rule-based provider inside Omega and
  Tirion on a free local model (Qwen3-1.7B via llama.cpp, $0) — every
  log and report says exactly what ran. A real LLM is one env var away.
- **Proof, not promises:** tests 5/5, timestamped run logs, Morning
  Reports, Tirion proof run, SonarQube Cloud project live with first
  analysis done (20 Dec 2026), and a real 6-hour unattended run on
  21 Dec night before submission.

## Demo line for the video

"This is NightCrew. I point it at any repo, go to sleep, and wake up to
a Morning Report — what it found, what it safely fixed in a copy, and
what needs a human. It never touches my real code."
