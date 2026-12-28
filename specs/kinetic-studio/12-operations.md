# 12 — W01 operations, capacity and acceptance

Status: PARTIAL, evidence updated 2026-12-06 AEDT. Parent [#379](https://github.com/workbench-soft/workbench-soft.github.io/issues/379).
Normative budgets remain in [06-engineering](06-engineering.md). This is a
runbook and evidence register, not a production SLO claim.

## Verified slices

| PR   | Evidence                                 | PR Games / browser        |
| ---- | ---------------------------------------- | ------------------------- |
| #510 | Bounded fixed-step catch-up              | 47111922683 / 47111922671 |
| #513 | Reproducible physics and reset benchmark | 47114106055 / 47114106012 |
| #532 | Frame bandwidth baseline                 | 47206842040 / 47206842037 |
| #574 | Delta poses and periodic keyframes       | 47207142857 / 47207142644 |
| #524 | Spatial field candidates                 | 47210500456 / 47210500348 |
| #587 | Adaptive frame pacing                    | 47210282791 / 47210282907 |
| #603 | Aggregated run telemetry                 | 47211413854 / 47211413919 |
| #606 | Post-GC retained heap regression         | 47211666715 / 47211666708 |
| #594 | 12 sockets, reconnect and reset          | 47212417975 / 47212418066 |

All listed PRs merged. Games deployment job in run 47212353720
succeeded for #606 and its ancestors, including #603, #524 and #587.
PR #594 merged at `421ac40fcceed3d9e423f6f49e1d4345aeab1510`.
Its original Games run 47239490577 failed; Pages 47239490625 was
cancelled. The descendant `7d4bdfb5bd18cd5a395cd1ac507974bb67680437`
contains that merge and passed Games 47244056713 / Pages 47244056611.
This confirms cumulative deployment, not a current production health check.

## Baselines and limits of evidence

- Node runner mixed-v1 (240 parts, 96 links), original p95 2.549 ms;
  later #524 p95 4.376 ms on a different runner/build. Do not attribute
  the difference to one optimization or claim a controlled speedup.
- Four-second fake-clock frame benchmark #587: mixed 41,404 B/s at 15 Hz;
  all-moving 240 long IDs 59,419 B/s at 3.75 Hz, previously 238,738 B/s
  at 15 Hz. JSON payload only; excludes other traffic and framing.
- #606: 100 heavy resets, 30 ticks per reset, retained heap +111,632 B
  after forced GC, provisional ceiling 16 MiB. Not client or isolate heap.
- #594: 12 live WebSockets against a local Worker, not 12 separate
  accounts under WAN or sustained heavy production load.
- Current main implements sustained-overload pausing in RunTimebase and
  stopFinishedRun. #610 still needs its integration evidence reconciled.
  #739 frame ACK window is merged; #742 adds the local heavy socket soak (execution pending).
- Current production smoke on #853 (47577557460) and the deployed
  library profile (47577557507) record HTTP 500 membership responses.
  Treat live acceptance as blocked; the underlying cause is not verified.

## Capacity model (not a measured capacity)

Cloudflare [pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/),
[limits](https://developers.cloudflare.com/durable-objects/platform/limits/)
and [lifecycle](https://developers.cloudflare.com/durable-objects/concepts/durable-object-lifecycle/)
checked 2026-12-04. Recheck before making a release or billing decision.

A running room schedules callbacks and cannot hibernate. Duration is
metered at an allocated 0.128 GB per active object, not its observed heap.
One continuously active room-hour consumes 460.8 GB-s. At 13,000 GB-s/day
on Free, the duration-only upper bound is about 28.2 active room-hours/day
across the account, or 1.18 continuously active rooms on average.
That is a quota arithmetic ceiling, not a concurrency recommendation.
Other games, storage, join/edit traffic and non-hibernating idle time
reduce the available capacity.

With the negotiated ACK protocol in #739, 15 frames/s and one ACK per
four frames give 3.75 incoming messages/s per active client. Cloudflare
applies a 20:1 billing ratio to incoming WebSocket messages. At 12 clients
this is approximately 8,100 metered requests per room-hour from ACKs
alone; the Free 100,000/day request allowance then permits at most 12.3
such room-hours/day before other traffic. A smaller frame rate reduces
this cost. Do not treat the billing ratio as a CPU reduction.

On Paid, the marginal duration charge beyond included allocation is
approximately USD 0.00576 per active room-hour before billing rounding,
request/storage charges and plan fees. The proposed 12-client ACK rate
adds approximately USD 0.001215 per room-hour in marginal requests
before rounding. No account plan, actual bill or reserved capacity is
verified. Default Durable Object CPU budget is 30 seconds per invocation;
incoming messages renew the budget, but this is not a substitute for
measuring runtime CPU and eviction/recovery.

## Incident and rollback

1. Identify deployed Worker version and main commit from the Games
   deployment run; record UTC time, browser/device and public fixture seed.
2. In Workers observability, filter the workbench-games Worker for
   `KINETIC_RUN_METRICS`, catch-up warnings and save errors. Record
   membership HTTP status and correlation ID for isolated-room failures.
   Verify the deployed revision before assuming any proposed metric exists.
3. Inspect ticks per elapsed window, pending maximum, payload rate,
   frame skips and platform CPU/error/duration metrics. Runtime clock
   resolution can conceal synchronous CPU cost; use platform CPU data.
   Do not include private blueprints, cookies, invite tokens or personal
   identifiers in logs or support reports.
4. Provisional investigation triggers: sustained tick backlog, payload
   above 64 KiB/s per client, repeated reconnects, any failed save or
   replay mismatch. Stop further rollout if data integrity is in doubt.
5. For a regression, identify a previously verified Worker version and
   check persisted schema/replay compatibility before rolling back.
   Use the existing Games deployment process or Cloudflare's Worker
   rollback controls with authorized access; do not delete user storage.
   If a prior engine cannot restore a new checkpoint, use the existing
   explicit recovery policy instead of claiming exact resume.
6. Repeat isolated-room HTTP, join/play/pause/reset/reconnect smoke and
   verify the new deployment version. Record results and unresolved
   limitations on #379.

### Local rollback rehearsal, 2026-12-24

The current release wrote room storage and a browser profile, release
`744198fd` (one week older) ran on both, then the current release returned.

- **Rooms:** 306 part types in two rooms read back identical in the older
  release. An edit made there survived the return.
- **Paused run:** it kept its phase and run ID in both directions, and its
  live state matched in the older release.
- **Local project:** it opened, took another part and saved in the older
  release, and the current release showed that part.
- **Newer part type:** a room with a drawn chute does not open in a release
  that lacks this part. The older release does not overwrite the room: it
  opened unchanged after the return.

So a rollback is safe for stored rooms, but rooms with parts newer than the
target release stay closed until the next forward deployment. Each local
server restart took about 2 s. This is not a production time objective: the
Cloudflare rollback itself still needs a person with account access.

### Worker crash and restart, 2026-12-25

`apps/games/scripts/kinetic-crash-restart.ts` kills a real local Worker with
no shutdown, once after saved edits and once six seconds into a run. Rooms
with 2, 4 and 12 people run at the same time. Two runs gave the same result.

- **Saved edits:** every person came back to the same revision and design.
- **Run:** it came back paused with the same run ID, lost about 2 s of the
  allowed 5 s, and continued for everyone.
- **Restart:** the local Worker answered again after 2.3 to 2.6 s.

The collaboration shard of the Kinetic browser workflow repeats this on main.
It does not measure a Durable Object that Cloudflare evicts or moves.

### Ten-minute local load, 2026-12-24

One room with 240 parts, six people and twelve sockets ran 37 times. In every
run ten sockets dropped together and rejoined the same run.

| Measure                                | Result               |
| -------------------------------------- | -------------------- |
| Rejoins, unexpected closes, errors     | 370, 0, 0            |
| Slowest rejoin of ten sockets together | 83 ms                |
| Slowest Run, Pause or Reset for all    | 22 ms                |
| Longest gap between frames             | 296 ms               |
| Frames per socket                      | 1.87 MB per minute   |
| Worker JavaScript heap, 8 minute run   | 21 to 66 MB, no leak |

The heap returned to 27 MB after each full collection, against the 128 MB
isolate limit. The local runtime process itself grew to about 370 MB, which
is not the isolate figure. This ran on one computer, so it says nothing
about production CPU, networks or capacity.

## Remaining acceptance

- Merge coherent compatible changes with the SHA guard; verify main checks and release gates afterward.
- Verify actual latest cumulative deployment, live smoke and logs.
- Measure 1/4/12 distinct clients across 0/30/100/240 parts including
  heavy links, fields and signals, full-duration run and reconnect storm.
- Record CPU, memory, bandwidth p95, active room capacity and quota usage;
  measure reference desktop and actual Android/iPhone rendering, startup,
  input latency and GPU/audio cleanup, including the 100-cycle test.
- Establish production join/save/crash-free baselines, alert thresholds,
  retention, dashboard and a production rollback with account access.
- Verify dependencies W02/W09 and recovery acceptance #403/#408 before
  closing #379. Do not use local smoke as proof of production SLOs.

### W01/Q02 — release transport smoke

The local Worker browser workflow and the Games deployment both run the bounded
Node smoke. It checks the HTML and a same-origin compiled JavaScript asset, opens
two disposable public sockets, exercises sandbox/play/frame/pause/reconnect/reset,
and closes every socket. Production must report the build commit in `release.json`
before and after the smoke. This isolates raw transport failures without claiming
membership, full browser, private-room, WAN or production SLO acceptance. The
existing production browser membership checks remain necessary; HTTP 500 evidence
is unresolved until a real successful run.

### W01/Q01 — maximum dynamic scene socket soak

The local browser workflow forks a 240-steel-part sandbox with 48-character IDs.
Six distinct authenticated browser contexts (one owner and five viewers) each
open two sockets, respecting the per-member connection limit. All twelve negotiate
frame ACKs. The owner runs for twenty seconds and pauses. The test requires
identical ordered frames on all peers, at least 40 frames, and mean JSON frame
payload no higher than 64 KiB/s per client. Every context is disposed on failure
or success. No production heavy traffic, authentication bypass, or loosened
admission limit is permitted. This is not a WAN, 12-account, 120-second or
production-capacity benchmark; execution evidence is pending.

### W01/Q03 — structured server events (2026-12-10)

The Worker and each `MachineRoom` log one `KINETIC_EVENT` object per lifecycle
event: `room_start`, `room_empty`, `socket_join`, `socket_reject` (reason and
HTTP status), `socket_close`, `run_start`, `run_end` (segment duration, ticks,
frame bytes), `run_timeout`, `run_overload` and `save_failed`. Each object has
`schemaVersion`, the Worker version id from the `CF_VERSION_METADATA` binding,
and the sample rate.

- **Privacy** field names and values are allowlisted scalars. Free text, room
  ids, invite tokens, cookies, participant ids and blueprints are dropped.
- **Correlation** `room` is a random 12-hex id per room object lifetime, and
  `run` is the first 12 hex digits of the random run id. Neither is a join link.
- **Bounds** one isolate logs at most 120 events of one name per minute; the
  next accepted event reports `dropped`. Head sampling stays at 1.
- **Queries** filter Workers Observability on `tag = KINETIC_EVENT` and group
  by `event`, `reason`, `version` or `room`. `KINETIC_RUN_METRICS` keeps the
  15 s tick p95 and payload windows.
- **Limits** active rooms are counted from `room_start` minus `room_empty`;
  an evicted room object logs no end event. Retention and dashboards depend on
  the account's Workers Logs plan and are not verified here.

### W01/E03 — stored benchmark baselines (2026-12-10)

`apps/games/benchmarks/kinetic-baseline.json` stores the 240-part frame
payloads (`mixed-v1`, `dynamic-long-ids-v1`) and the calibrated physics p95
(`gravity-v1`, `mixed-v1`) with commit, date and runtime. A metric may grow at
most 10%; a growth with a reason goes into `justified` under the metric name.

- **Frame bytes** run on a fake clock, so they are deterministic. The gate
  checks them in every `pnpm test`.
- **Physics p95** divides step p95 by a fixed floating-point loop, keeps the
  best of five runs, and fails only when three attempts all regress. It runs
  with `KINETIC_BENCH=1` (`mise run kinetic-bench`).
- **Same runner** the `Kinetic benchmark` workflow measures each main commit
  and its parent in one job and gates `mixed-v1` on the parent. A busy PC
  swung the ratio 3x between runs, so the stored physics values are reference
  only. Gravity p95 is spike-bound and reported, not gated.
- **Evidence** both reports land in the job summary and a 90-day artifact.
  `KINETIC_BENCH_WRITE=1` rewrites the baseline after an approved change.
- **Limits** Node timings on CI runners, not browsers, devices or Workers CPU.

### W01/Q03 — browser reports and Copy diagnostics (2026-12-10)

The page counts uncaught errors, rejected promises, WebGL loss or failure and
room reconnects. Each distinct one goes to `POST /api/kinetic/client-event` by
`sendBeacon`, at most five per page, and the Worker logs it as a
`KINETIC_EVENT` (`client_error`, `client_webgl_lost`, `client_reconnect`).

- **Privacy** an error sends its name and an 8-hex FNV signature of name,
  message and first stack frame. Message text, blueprints and room links stay
  on the device. The Worker keeps only `kind`, `signature`, `count`,
  `renderer`, `online`, `offline` and `busy`.
- **Bounds** same-site only, at most 1 KiB, no Durable Object call, so no
  storage writes; the shared per-isolate event bound applies.
- **Copy diagnostics** the Project panel button copies `key=value` lines:
  deployed commit from `release.json`, time, language, browser, viewport,
  online, room connected, renderer, event counts and the last ten event codes.
  A refused clipboard shows the text for manual copy. All text is in 9 languages.

### W01/Q03 — alert thresholds and E04 drift check (2026-12-11)

These limits start an investigation when a person reads Workers Logs. They do
not claim an SLO, and no job checks them: that needs Observability query access
to the Cloudflare account. The code that computed them had no caller and was
removed on 2026-12-25.

| Alert           | Fires when                                     | Level |
| --------------- | ---------------------------------------------- | ----- |
| `tick-p95`      | `tickElapsedP95Ms` above 8 ms                  | warn  |
| `payload`       | payload above 64 KiB/s per client              | warn  |
| `tick-backlog`  | `pendingMax` at 60 ticks or more               | warn  |
| `overload`      | any `run_overload`                             | warn  |
| `save-failure`  | any `save_failed`                              | page  |
| `join-success`  | joins below 99.5% of 20+ non-capacity attempts | page  |
| `client-errors` | `client_error` above 0.1% of page reports      | warn  |

- **Room full** 429 capacity rejects stay out of join success.
- **Drift** `machine-run-drift.test.ts` runs 120 s of late and stalled 33 ms
  callbacks on seeds 1, 7 and 42: 1x and 0.5x end within one tick of the wall
  clock, catch-up stays under the 60-tick overload line, 2x reaches the tick
  cap with no debt.
- **What runs without a person** each deployment checks the live release. The
  daily `kinetic-production-sweep.yml` starts the live suites, whose failed
  runs show in GitHub Actions, and `do-quota-alert.yml` watches the daily
  write budget. None of them sees `save_failed`, `run_overload`, join
  success or client errors of real players.

## Room write latency (WBS-65)

Filter KINETIC_EVENT records to event room_write and the target Worker version.
For the twelve member recovery scenario select participants = 12, anonymous = 0
and checkpoint = true. Group by source and ok. Report the sample count, median
and p95 of writeMs for successful writes. Report failures and dropped events
separately. A second socket for one participant counts once toward participants.

The timer surrounds one storage.put call. It excludes checkpoint serialization,
queue wait and client round trips. A zero measurement is possible at clock
resolution. The checkpoint source covers periodic and switch saves, control
covers run transitions and room covers full record commits. A false checkpoint
flag means that the write did not include a saved simulation.

The event shares the existing per-isolate rate limit. It carries no participant
IDs, storage keys, payloads or error messages. Memory usage and migration under
load still require separate measurements.

### Summarize a twelve participant export

From apps/games, run the following command with the Worker version and a local
JSON Lines export. Each nonblank line must be one structured KINETIC_EVENT
object. Extract the event objects from provider wrappers before use. Limit the
export to one load scenario and time window. The report combines rooms.

```sh
mise x -- node scripts/kinetic-write-report.ts VERSION events.jsonl
```

The report uses the middle pair for an even sample and nearest rank for p95.
Missing samples produce null. Dropped counts cover the selected version across
rooms and occupancies. They cannot identify missing twelve member writes.
Exit 1 means a failed write, invalid record or no qualifying successful writes.
Exit 2 means invalid arguments, unreadable input or malformed JSON. A zero exit
code alone does not establish adequate coverage or release acceptance.
