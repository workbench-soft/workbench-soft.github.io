# 13 — W14 security, abuse limits and operations

Status: PARTIAL. Parent [#392](https://github.com/workbench-soft/workbench-soft.github.io/issues/392),
recovery gates [#408](https://github.com/workbench-soft/workbench-soft.github.io/issues/408).
Normative requirements: S02 in [05-collaboration](05-collaboration.md), Q02 and
Q03 in [06-engineering](06-engineering.md). The W01 capacity runbook stays in
[12-operations](12-operations.md); the write quota history stays in
[kinetic-room-quota](../kinetic-room-quota.md). This file is the threat model,
the inventory of every entry point with its control, and the security runbook.

## One-pager

- **Assets** room designs and runs, private room access, member and profile
  credentials, earned credits, community listings and the account-wide
  Cloudflare Free quota (100,000 Durable Object rows written a day).
- **Biggest risk** budget abuse, not data theft: on 2026-12-04 to 12-08 test
  traffic alone spent the daily write quota and every room failed until
  00:00 UTC.
- **Controls** every route checks method, Origin and a capability before it
  reaches a Durable Object; every socket message passes a size limit, a
  schema parser and a per-socket budget; profile routes and room creation
  pass ingress rate limits keyed by an HMAC of the source network.
- **New in W14** a per-socket budget for invalid messages, a per-room daily
  budget for periodic checkpoint writes, property-based fuzz tests for each
  protocol and payload parser, a route security matrix test, frame and
  content-type headers, and a burn-rate alarm on the daily write quota.
- **Residual risks** listed at the end, each with its owner and the reason it
  stays open.

## Assets and actors

| Asset                       | Where it lives                                    | Harm if lost or forged           |
| --------------------------- | ------------------------------------------------- | -------------------------------- |
| Room design, run, history   | `MachineRoom` SQLite storage                      | Work lost, griefing              |
| Private room access         | Member cookie, invitations                        | Private blueprint disclosed      |
| Profile credential          | `MachineProfile`, `HttpOnly` cookie               | Credits or listings taken over   |
| Earned credits and victory  | Room ledger, profile delivery records             | Forged progress                  |
| Community listings, reports | `MachineProfile` community storage                | Abuse content, report flooding   |
| Daily write quota           | Cloudflare account, shared by every Worker        | Every room fails until 00:00 UTC |
| Admission secret            | Worker secret `PROFILE_CREATION_ADMISSION_SECRET` | Source quota bypass              |

Actors: an anonymous visitor, a room viewer, editor and owner, a profile
holder, a moderator, a scripted client (bot, CI, agent), and a network
attacker. No actor holds a server role; the Worker trusts no client claim of
victory, role, revision, credit or identity.

## Trust boundaries

1. **Browser or app to Worker** HTTPS and WSS only, through Cloudflare. The
   Worker sees `Origin`, `Cookie` and `CF-Connecting-IP`.
2. **Worker to Durable Object** the Worker resolves a room or profile object
   only after the route, method and Origin checks pass.
3. **Durable Object to storage** each object owns its storage; writes are
   atomic multi-key puts, so a failure leaves the last committed state.
4. **CI and agents to production** live tests run only from GitHub Actions,
   behind the write guard (see the quota spec).

## HTTP entry points

Every row is covered by `worker/route-security.test.ts`, which drives the
default fetch handler and fails if a denied request reaches a Durable Object.

| Route                                            | Method     | Gate before the object                                  | Capability in the object                       |
| ------------------------------------------------ | ---------- | ------------------------------------------------------- | ---------------------------------------------- |
| `/games/ws/<CODE>` (legacy rooms)                | WS upgrade | 6-char code, `Upgrade`, `sameSite`                      | Player token per socket                        |
| `/games/ws/machine/<24 hex>`                     | WS upgrade | `Upgrade`, `sameSite`                                   | Member cookie or anonymous viewer              |
| `/games/ws/machine/<id>/membership`, `/credits`  | POST       | `sameSite`                                              | Same-origin POST, member cookie, caps          |
| `/games/ws/machine/<id>/profile-link`, `-unlink` | POST       | Feature flag, profile ingress limit, exact Origin       | Member cookie plus profile cookie              |
| `/games/ws/machine-private/create`, `/fork`      | POST       | Source limit, exact Origin; random 96-bit room id       | Bootstrap issues the owner credential          |
| `/games/ws/machine-private/<id>`                 | WS upgrade | Exact Origin, `Upgrade`                                 | Member cookie required, revocation checked     |
| `/games/ws/machine-private/<id>/<action>`        | POST       | Exact Origin, POST only                                 | Owner for invite, roster, revoke; invite token |
| `/games/profile/kinetic/<action>`                | POST       | Feature flags, exact Origin, source and location limits | Profile cookie; creation admission secret      |
| Community and custom-mission actions             | POST       | Feature flags, profile ingress limit                    | Profile cookie, moderator readiness            |
| `/api/kinetic/campaign-hint`                     | GET        | Fixed answers only, no storage                          | None needed                                    |
| `/games/r/<CODE>`                                | GET        | Code check, canonical redirect                          | Static page only                               |
| Everything else                                  | GET        | Static assets                                           | None                                           |

`sameSite` admits a missing Origin for native apps and the app origins
`localhost` and `127.0.0.1`; an Origin of `null` is refused. Membership and
private actions require the exact page origin.

## WebSocket messages

`worker/machine-peer-message.ts` parses each frame; `worker/machine-peers.ts`
charges its budget. A message passes in this order:

1. **Active peer** a revoked or closing socket is ignored.
2. **Size** text only; 4,096 bytes for ordinary commands, 128 KiB for bulk
   design edits, which also cost an edit token before parsing.
3. **Schema** `JSON.parse`, then a typed parser per family: edit envelope,
   run control, transport, inspection, frame ACK, cursor. Unknown or refused
   types return nothing.
4. **Invalid budget** each rejected message costs one token from a bucket of
   32 that refills 4 a second. An empty bucket closes that socket with 1008.
5. **Role** viewers cannot edit; owner-only actions check the member record.
6. **Rate** edits: 8-token burst, one token per 35 ms. Cursor: one per 80 ms
   inside ±16,384 px. Inspection: its own read bucket. Frame ACK: at most 30
   unacknowledged frames, then 1013 for that socket only.
7. **Revision** versioned edits and run controls carry the expected revision
   and an idempotency receipt; a stale or replayed command changes nothing.

## Threats and controls

| Threat (S02 acceptance)          | Control                                                        | Test                                             |
| -------------------------------- | -------------------------------------------------------------- | ------------------------------------------------ |
| Forged win or credit             | Victory and credit come only from the server simulation        | `machine-run-control-winning`, credit tests      |
| Forged inventory or mission      | Catalogue and mission checked server-side per command          | `machine-room-switch`, run-control guards        |
| Replayed command                 | Edit and run receipts, idempotent by id                        | `machine-run-control-record`, edit receipts      |
| Stale revision                   | Expected revision in each versioned command                    | `machine-run-control-guards`, versioned edits    |
| Unauthorized delete, run, revoke | Role and owner checks in the room                              | `machine-private-invitations`, run-control tests |
| Viewer escalation                | Viewer role rejected before the edit bucket                    | `machine-peer-quota`, `machine-member-socket`    |
| Guessing a private room id       | 96-bit random id, cookie path-scoped, no listing               | Private body and invitation tests                |
| XSS in names and levels          | React text rendering, no `innerHTML` with user text            | Component tests; `nosniff` and frame headers     |
| Oversized or recursive frames    | Byte limits before `JSON.parse`; parsers bound depth and count | `machine-protocol-fuzz`, `machine-body-fuzz`     |
| Malformed or fuzzed messages     | Typed parsers return nothing; invalid budget closes the socket | `machine-protocol-fuzz`, `machine-peer-junk`     |
| Rate abuse on one socket         | Edit, cursor, read and invalid buckets                         | `machine-peer-quota`, `machine-peer-junk`        |
| Reconnect storm                  | Socket caps 2 per member, 12 per room; jittered client backoff | `machine-member-socket`, transport admission     |
| Profile and community abuse      | Source and location ingress limits, report window 10 min       | `machine-profile-ingress`, report admission      |
| Room creation flood              | 20 creations and forks a minute per source network             | `machine-room-ingress`                           |
| Write quota exhaustion           | Live tests in CI once a day, write guard, checkpoint budget    | `machine-checkpoint-budget`, guard tests         |
| Clickjacking of room pages       | `X-Frame-Options: SAMEORIGIN`, `frame-ancestors 'self'`        | `kinetic-static-headers` test                    |
| Secret in the client bundle      | Secrets only as Worker secrets; repo secret scan in CI         | Site lint secret scan                            |
| Token or address in telemetry    | Telemetry fields are counts and codes; source keys are HMACs   | Run metrics tests                                |

## Limits and quotas

| Limit                           | Value                                     | Module                                  |
| ------------------------------- | ----------------------------------------- | --------------------------------------- |
| Ordinary and bulk message bytes | 4,096 and 131,072                         | `machine-peer-message.ts`               |
| Edit burst and refill           | 8 tokens, 1 per 35 ms                     | `machine-rate-limit.ts`                 |
| Invalid messages per socket     | 32 burst, 4 a second, then close 1008     | `machine-peer-junk.ts`                  |
| Sockets                         | 2 per member, 12 per room                 | `machine-member-capability.ts`          |
| Members and participants        | 64 members, 12 participants               | `machine-member-capability.ts`          |
| Pending invitations             | 32, each alive 24 hours                   | `machine-private-invites.ts`            |
| Edit history                    | 32 per author, 128 per room, 512 KiB      | `machine-history-limits.ts`             |
| Edit receipts                   | 128                                       | `machine-edit-receipts.ts`              |
| Periodic checkpoints            | Every 4 s for 450 a UTC day, then 30 s    | `machine-checkpoint-budget.ts`          |
| Profile ingress                 | 120 a minute per source, 600 per location | `wrangler.jsonc` rate limits            |
| Private room creation and forks | 20 a minute per source network, then 429  | `machine-room-ingress.ts`               |
| Custom mission submission       | One per 30 s per profile                  | `machine-custom-owner-quota.ts`         |
| Community report window         | 10 minutes                                | `machine-community-report-admission.ts` |

## Retention and privacy

- **Legacy rooms** deleted by their alarm once empty for the room timeout.
- **Machine rooms** kept while their link is shared; a room has no automatic
  expiry, so a returning group keeps its work. Default chosen in W14; a
  deletion would itself spend write quota.
- **Profiles** erasure deletes the profile, its sessions, community records
  and room links in bounded batches; see the profile erasure entries in
  [08-status](08-status.md).
- **Community** listings retire on their deadline; reports keep a bounded
  window.
- **Local projects** 64 projects in IndexedDB on the device.
- **Telemetry** Workers Observability keeps logs for its plan period. Logs
  hold counts, codes and room ids of public rooms; no tokens, cookies,
  private blueprints, names or addresses. Source rate-limit keys are HMACs
  of the source network under the admission secret.
- **Indexing** private rooms have no public URL; `/games/r/` pages carry
  only public codes.

## Runbook

### Write quota alarm

1. **Signal** the hourly `do-quota-alert.yml` issue, either "reached 70,000"
   or "on track to pass 100,000".
2. **Stop the writers** cancel running live workflows; agents stop live
   scripts. `kinetic-live-guard.ts` already refuses runs outside CI.
3. **Find the source** query `durableObjectsPeriodicGroups` by namespace and
   object for today, then Workers Observability by room id, as the quota
   spec describes.
4. **After 00:00 UTC** check one admission with the room diagnostic
   workflow, once.

### Abuse on a room or profile route

1. **Measure** Workers Observability for status 429 and 1008 closes by
   route; no personal data leaves the dashboard.
2. **Tighten** lower a `ratelimits` value or turn off a feature flag in
   `kinetic-profile-production.json`, then deploy through the Games
   workflow. Flags fail closed.
3. **Rotate** if the admission secret may have leaked, rotate it through
   `rotate-secrets`; source keys change with it.

### Security bug

1. **Contain** turn off the feature flag or roll back to the last verified
   Worker version, as in [12-operations](12-operations.md).
2. **Fix** add a failing test first, then the fix, through a PR merged
   under the main-first policy.
3. **Record** add a dated entry to this file and to `08-status.md`.

## Residual risks

- **Room creation from many networks** the creation limit counts per
  source network. A client spread over many networks can still open rooms;
  each costs about 8 rows, and the write budget and quota alarms catch it.
- **Public room ids** a public machine room id is chosen by the client; any
  24-hex id opens a room. Public rooms are public by design.
- **Native identity** native and anonymous sockets count individually until
  secure native identity lands (PRG-S03).
- **Production gates** load, eviction and WAN measurements stay with W01 and
  PRG-S10; this file does not claim them.

## Changes

### 2026-12-10 Threat model, abuse limits and quota budget (W14, PRG-S10)

- **Why** S02 and Q02 to Q03 asked for a threat model, capability checks on
  every route and message, abuse limits, fuzz tests, quotas, retention and a
  runbook; the write quota ran out on five days in a row.
- **Changes** this file; an invalid-message budget per socket; a per-room
  checkpoint write budget; fast-check fuzz tests for the peer message,
  edit envelope, run control, transport, inspection, blueprint and saved-run
  parsers; a route security matrix test; frame headers; a burn-rate alarm
  in `scripts/live-quota-guard.ts`.
- **Library** `fast-check` joins `apps/games` dev dependencies for the fuzz
  tests: the `stack` skill names no property-testing tool, and a
  hand-written generator would repeat it.
- **Docs** [kinetic-room-quota](../kinetic-room-quota.md), [08-status](08-status.md),
  [11-task-register](11-task-register.md).

### 2026-12-11 Rate limit on private room creation (W14)

- **Why** private room creation and forks had no ingress limit, and each
  new room writes about 8 rows of the shared daily quota.
- **Changes** `worker/machine-room-ingress.ts` limits `machine-private/create`
  and `fork` to 20 a minute per source network through the new
  `ROOM_CREATE_LIMIT` rate-limit binding, keyed by an HMAC of the network
  under the admission secret. Over the limit the Worker answers 429 with
  `Retry-After: 60`, and the page shows "Too many new rooms from this
  network. Try again in a minute." in all 9 languages. A local Worker without
  the secret skips the limit; the deploy check now requires the binding.

### 2026-12-11 Script security policy with hashed inline scripts (W14)

- **Why** S02 asks for a CSP; pages had frame and type headers only.
- **Changes** `scripts/kinetic-script-policy.ts` hashes every inline script in
  the built pages after `finish-build` has marked them, and `_headers` sends
  one policy for all pages: `script-src 'self' 'wasm-unsafe-eval'`, the
  visit counter host `static.cloudflareinsights.com` and the SHA-256 of each
  inline script. JSON-LD data blocks are not hashed and do not run. Rapier's
  physics engine needs `'wasm-unsafe-eval'`; JavaScript eval stays blocked.
- **Native** the Android and iOS apps load `dist` without `_headers`, so the
  bridge script Capacitor injects is unaffected.
- **Check** a local Worker served the build and six pages, the Kinetic
  editor included, loaded with no policy violation and a rendered canvas.
