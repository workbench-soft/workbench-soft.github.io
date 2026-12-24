# Kinetic room write quota

Keep Kinetic rooms inside the Cloudflare Workers Free plan. A paid plan needs
the owner's yes.

## 2026-12-08: CI spent the daily Durable Objects write limit

### Problem

- **Symptom** on 2026-12-08 every `POST /games/ws/machine/<id>/membership`
  and `/credits` returned HTTP 500 (Cloudflare 1101). Telemetry said
  "Exceeded allowed rows written in Durable Objects free tier."
- **Limit** the Workers Free plan allows 100,000 SQLite rows written per day
  for the whole account. It resets at 00:00 UTC.

### Measurement

Rows come from the GraphQL dataset `durableObjectsPeriodicGroups`
(`sum.rowsWritten` by `namespaceId`, `objectId` and `name`). Owners come from
Workers telemetry: each room id in `$workers.event.request.url`, grouped by
`$workers.event.request.cf.asOrganization` and the user agent.

| Day (UTC)  | MachineRoom rows | Other namespaces |
| ---------- | ---------------- | ---------------- |
| 2026-12-03 | 61               | ~150             |
| 2026-12-04 | 105,752          | ~900             |
| 2026-12-05 | 113,900          | ~110             |
| 2026-12-06 | 84,290           | ~100             |
| 2026-12-07 | 100,427          | ~130             |
| 2026-12-08 | 101,814          | ~100             |

2026-12-07 by source, 794 rooms, each alive under one hour:

| Source                                                                                              | Rooms | Rows   | Share |
| --------------------------------------------------------------------------------------------------- | ----- | ------ | ----- |
| GitHub Actions (Microsoft networks, HeadlessChrome)                                                 | 553   | 60,963 | 61%   |
| Private rooms from `machine-private/create` and `fork`, 99% of those calls from the two CI networks | 161   | 21,990 | 22%   |
| AWS Ireland, HeadlessChrome 159 (same as CI Playwright)                                             | 72    | 17,335 | 17%   |
| Real browsers (home and mobile networks)                                                            | 8     | ~140   | 0.1%  |

- **Cause** the 10 `kinetic-*-production.yml` suites ran on every successful
  Games deployment through `workflow_run`. Main got 215 commits touching
  `apps/` that day, so each deploy that landed opened dozens of live rooms.
- **Cost per room** a test room writes 8 rows to join and 80 to 2,217 rows
  while a run checkpoints every 4 seconds or 240 ticks.

### Change

- **Daily sweep** the 10 production suites lose their `workflow_run`
  trigger. `kinetic-production-sweep.yml` dispatches them once a day at 21:30
  UTC against the latest successful Games deployment on main. A late sweep
  can only spend the last 2.5 hours before the reset.
- **Per deploy** the deploy job keeps `kinetic-production-smoke.ts`, one
  room per deploy, as release verification.
- **Quota class** the room boundary already answers 503 with
  `x-kinetic-room-failure: quota`. The client now reads it and shows "Room
  service busy, try after 00:00 UTC." in all 9 languages, in the room and in
  the local workshop it falls back to.

### Expected effect

- **CI rows** from ~61,000 a day (one suite set per deploy) to one suite set
  a day.
- **Check** after the 2026-12-09 00:00 UTC reset, a live room MUST admit a
  member (`POST /membership` returns 200), and the daily total MUST stay well
  under 100,000.

### Open

- **AWS Ireland** 17% came from headless Chrome on AWS, not from GitHub's
  networks. Its runner (a cloud agent session or another runner) is not
  identified yet.

### 2026-12-09: post-reset diagnostic

At 00:14 UTC, [diagnostics run 48026029739, attempt 2](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48026029739/attempts/2)
still returned HTTP 503 for a fresh anonymous membership GET. The three
scoped telemetry queries returned no matching errors. That run did not
capture the room failure header, so it does not establish renewed quota
exhaustion or successful recovery. The diagnostic now reports the same
allowlisted failure classification as the release smoke on HTTP 503, without
logging arbitrary header values or probing any existing room. Keep the
release gate failing until a fresh admission and transport smoke pass.

The classified [diagnostic 48194465190](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48194465190)
at 00:16 UTC confirmed HTTP 503 with the quota classification after reset.
[Games 48194361821](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48194361821)
uploaded the next candidate but reproduced the same classified 503 at 00:19 UTC.
The diagnostic now queries account-wide periodic and invocation analytics once
on classified quota failures, projecting only previous/current UTC-day aggregate
row reads, row writes, duration and estimated requests. No object-level or user
traffic is queried. Missing or rejected analytics are not treated as zero;
usage telemetry is not a billing counter and cannot substitute for live recovery.

## 2026-12-09: live tests at most once a day

### Problem

- **Still per deploy** after the daily sweep landed, each Games deploy still
  opened live rooms through `kinetic-production-smoke.ts`, each Pages run
  still started Paint production smoke, and Runner production smoke ran
  every 6 hours. Main gets about 200 deploys a day.
- **Owner's rule** live tests against production MUST run at most once a
  day, all from one sweep.

### Change

- **One sweep** `kinetic-production-sweep.yml` is the only automatic trigger
  of a live test. At 21:30 UTC it dispatches the 10 Kinetic suites, the
  Kinetic room smoke (`kinetic-live-room-diagnostics.yml`), Paint production
  smoke and Runner production smoke.
- **Write guard** before it dispatches, `scripts/live-quota-guard.ts` reads
  today's account-wide `rowsWritten` from `durableObjectsPeriodicGroups`.
  The sweep skips with a warning when today already holds 50,000 rows or
  more, or when the analytics answer is missing.
- **Late start** GitHub often starts the 21:30 sweep after midnight UTC, when
  the new day has no writes yet. From 2026-12-20 to 2026-12-24 every sweep
  skipped for that reason. Before 06:00 UTC the guard now counts a missing
  entry for today as 0, if the same answer holds yesterday's rows.
- **Deploy check** the Games deploy runs `kinetic-production-smoke.ts` with
  `KINETIC_SMOKE_ROOMS=0`: release, pages and profile availability over
  HTTP, and no room.
- **Manual runs** each live workflow keeps `workflow_dispatch`. The room
  diagnostic runs its tests on push and its live probe only on dispatch.
  Runner smoke loses its 6-hour schedule, Paint smoke its `workflow_run`.

### Check

- **Daily total** the next full UTC day MUST stay well under 100,000 rows.
- **Sweep** its run MUST log `LIVE_QUOTA_GUARD` with today's rows and the
  dispatched workflows.

## 2026-12-09: write guard on every live Kinetic run

### Problem

- **Manual runs** only the daily sweep checked today's writes. A Kinetic
  suite started by hand opened rooms at any total, so a few manual runs on
  a busy day could still reach 100,000 rows.

### Change

- **Shared guard** `.github/workflows/live-quota-guard.yml` runs
  `scripts/live-quota-guard.ts` as a reusable workflow with a `run` output.
- **Each live Kinetic workflow** the 10 suites and the room diagnostic call
  it before any job that opens a room, and skip that job unless `run` is
  `true`. A dispatch from the sweep checks once more, which costs one
  analytics query.
- **Sweep** `kinetic-production-sweep.yml` calls the same workflow in place
  of its own step.
- **Out of scope** Paint and Runner production smoke only read pages and
  `runners.workbench-soft.com/health`, so they stay unguarded.

### Check

- **Skip** a Kinetic suite dispatched while today holds 50,000 rows or more
  MUST end with its live job skipped and the guard's warning.

## 2026-12-09: the AWS writer, live runs in CI only, and an early warning

### Problem

- **AWS writer** Workers Observability shows the 17% from "AWS Ireland"
  as headless Chrome 159, the build Playwright installs here. It came from
  AWS machines in Oregon and Virginia, an AS name Cloudflare reports as
  Amazon Data Services Ireland. It ran on Dec 6 to 8 in the hours when
  agents opened dozens of Kinetic PRs, hit `/games/ws/machine/*` and
  `machine-private/*`, and stopped at 07:00 UTC on Dec 8, when the limit ran
  out. Agent sessions ran the production smoke scripts from their own cloud
  machines.
- **Late notice** Cloudflare emails only after the limit is used up.
- **Missed workflow** `kinetic-live-transport.yml` opens a room when
  dispatched with `probe_live`, without the write check.

### Change

- **CI only** `apps/games/scripts/kinetic-live-guard.ts` stops each live
  script with exit code 2 unless `GITHUB_ACTIONS` is `true`. Scripts that
  always target production call `requireLiveRunner()` right after their
  imports. The a11y,
  audio and release smoke scripts check the origin they were given, so the
  local Worker at `http://127.0.0.1:8787` still runs anywhere. The release
  smoke checks it only before opening rooms, after its HTTP-only exit.
- **Live transport** its `live` job needs `live-quota-guard.yml`.
- **Early warning** `do-quota-alert.yml` runs hourly. It calls
  `scripts/live-quota-guard.ts` with `LIVE_QUOTA_MAX=70000`, and opens one
  issue a day once today's writes reach that.

### Check

- **Agents** a live script run outside CI MUST print the guard's message
  and send no request.
- **Warning** a day over 70,000 rows MUST get exactly one issue.

## 2026-12-10: per-room write budget and a burn-rate alarm (W14)

### Problem

- **One room** a single room running for hours still writes a checkpoint
  every 4 seconds: 900 rows an hour. A script that keeps runs going in a few
  rooms can spend the account's day alone.
- **Late alarm** the hourly alert fires at 70,000 rows. A burst early in the
  UTC day reaches the limit before the alert sees it.
- **Junk traffic** malformed socket messages cost nothing, so a client can
  keep a room busy with them.

### Change

- **Checkpoint budget** `worker/machine-checkpoint-budget.ts` gives each room
  450 periodic checkpoints a UTC day at the 4-second cadence, about 30 minutes
  of running. After that a room saves at most every 30 seconds until 00:00
  UTC. Transitions (pause, stop, victory, edits) always save. A long run
  therefore costs at most about 2,800 checkpoint rows a day, and recovery
  after the budget rolls back up to 30 seconds.
- **Invalid messages** `worker/machine-peer-junk.ts` closes a socket with
  1008 after 32 rejected messages in a burst, refilling 4 a second.
- **Burn rate** `scripts/live-quota-burn.ts` projects today's rows to the end
  of the UTC day from the rows so far. `do-quota-alert.yml` opens one issue a
  day when the projection passes 100,000, once at least 2 hours and 10,000
  rows have passed.

### Check

- **Room** once a room spends its 450 fast checkpoints, its next periodic
  checkpoints MUST come 30 seconds apart, as the budget test shows.
- **Alarm** a fast early burn MUST get its issue before 70,000 rows.

## 2026-12-12: fewer rows per edit (performance audit)

### Problem

- **Unchanged keys** each edit put 11 keys, each a billed row. The `level`
  and `won` mirrors were rewritten with the values they already held, and
  both receipt journals were rewritten although an edit appends to one.

### Change

- **Skip unchanged keys** `saveRoom` in `worker/machine-room-storage.ts`
  takes the stored record and receipts. It leaves out `level` and `won` when
  they match and the journal the edit didn't touch. Stored values stay the
  same, so rollback builds and `loadRoom` read identical mirrors.

### Check

- **Rows** an edit in a member room MUST put 8 keys, not 11, as
  `worker/machine-room-write-rows.test.ts` shows.

### Open

- **Mirrors** `design` and `rev` still duplicate `room-v1` on every edit,
  2 rows, for rollback compatibility. Dropping them needs a versioned change.
- **Checkpoint clear** every edit writes `room-run-checkpoint-v1: null`, 1
  row, even when no checkpoint is stored.
- **First visit** a first visit joins a fresh public room behind the
  landing, about 8 rows, even when the visitor then picks Sandbox or Together
  and forks another room.
