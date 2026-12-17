# Tech Debt Night Crew

Built during WeMakeDevs **Night Shift** (17-23 Dec 2026) by Julian Rohmansyah
([@dellairdrop](https://github.com/dellairdrop)).

While you sleep, a night crew of [Omega](https://github.com/future-agi/omega)
agents reads [SonarQube Cloud](https://sonarcloud.io) issues for this repo,
hands the safe mechanical fixes to [Tirion](https://tirion.dev), keeps the
quality gate green on `main`, and writes a morning report.

## How it works

- Every 30 minutes an Omega agent wakes and runs one cycle
  (`scripts/run-cycle.js`): fetch SonarQube issues + quality gate,
  classify safe vs report-only, hand safe fixes to Tirion.
- Model budget is hard-capped in code (`src/quota.js`): OpenRouter `:free`
  allows 50 requests/day, the crew stops calling the model at 45 and
  continues deterministically (SonarQube checks, tests, logs) instead of
  crashing. Max 3 model requests per cycle, 12 cycles = a 6-hour run.
- State is written to disk every cycle (`runs/state.json`, atomic rename),
  logs are timestamped (`runs/YYYY-MM-DD.log`). Pull the plug mid-run and
  the next start resumes from the last completed cycle.
- `npm run report` prints the morning report from saved state.

## Run it

```bash
npm test          # unit tests (node:test, no dependencies)
npm run cycle     # one deterministic cycle against SonarQube Cloud
npm run report    # morning report
```

Environment: `SONAR_PROJECT_KEY` (default `dellairdrop_tech-debt-night-crew`).

## Layout

- `src/quota.js` — daily model-request hard cap
- `src/state.js` — crash-safe state + timestamped run logs
- `src/sonar.js` — SonarQube Cloud API + safe-issue classification
- `src/crew.js` — one cycle + morning report
- `omega/` — Omega agent project (scaffolded with `omega init`)
- `docs/` — run plan and demo script
