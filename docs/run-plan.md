# 6-hour unattended run plan (free-tier lean design)

- 12 cycles, one every 30 minutes, Omega agent wakes `scripts/run-cycle.js`.
- Per cycle: deterministic SonarQube read + classification + log first,
  then at most 3 model requests for safe Tirion fixes (36 total).
- Hard cap 45 model requests per UTC day in `src/quota.js`; at the cap the
  crew logs and continues deterministically. 429 = wait for next cycle,
  never retry fast (failed requests still count).
- Pull-the-plug test early in the run: kill the process after cycle 1-2,
  restart, verify the log shows resume from saved state.
- Scheduling the run across 07:00 WIB (00:00 UTC quota reset) gives a
  fresh 50 requests mid-run.
- Evidence: `runs/YYYY-MM-DD.log` timestamps spanning >= 6 hours plus
  `runs/state.json` cycle history and the morning report.
