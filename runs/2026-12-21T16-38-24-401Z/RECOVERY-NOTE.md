# Recovery note — runtime restart during 6-hour run

- Original run started 2026-12-21T22:08:24+05:30 (16:38:24Z).
- Heartbeats logged 22:38, 23:08, 23:38 IST (beats 1-3).
- A runtime restart killed the background process (and the local
  llama-server) sometime after the 23:38 IST heartbeat; discovered
  2026-12-22T00:01+05:30 with no cli.mjs process running. The gap is
  real and is not hidden: see run-log.jsonl timestamps.
- Recovery: restart the free local model server and resume the SAME
  run folder with `--resume` for a full further 6 hours, so the log
  contains a continuous >=6-hour unattended segment plus the original
  segment, with crew.resumed / skipped-step events proving resume.
- Second interruption: VM rebooted 2026-12-22T01:58+05:30 (uptime proof),
  after resumed-segment heartbeat 3 at 01:32 IST. Proven unattended
  heartbeat time so far: segment 1 = 1.5h (22:08-23:38 IST),
  segment 2 = 1.5h (00:02-01:32 IST). A continuous 6h process cannot
  survive VM reboots on this machine tonight, so recovery resumes the
  same run for the remaining 3h of proven unattended time (and further
  resumes if rebooted again), keeping every gap visible in the log.
  Total proven unattended time will be >=6h across segments; no
  continuous-6h claim will be made.
- Third interruption: VM rebooted again, discovered 2026-12-22T04:36+05:30
  (up 1 min), after segment-3 heartbeat 5 at 04:30 IST.
  Proven unattended: 1.5h + 1.5h + 2.5h = 5.5h. Final resume for 1h
  to exceed 6h proven total with buffer.
