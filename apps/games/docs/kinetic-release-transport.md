# Kinetic production transport diagnostics

The Games release gate checks the exact deployed source and verifies the
initial authoritative room snapshot before exercising the cooperative and
recovery scenarios. On an initial snapshot failure, a separate anonymous
HTTP upgrade probe uses the same disposable room endpoint.

The probe reports the HTTP status, Cloudflare ray identifier and, if present,
a four-digit Cloudflare error code. It does not log room URLs, credentials,
request headers or raw response bodies. It has a five-second deadline, closes
any successful diagnostic upgrade immediately and never retries or suppresses
the original failed acceptance assertion.

The HTTP probe is diagnostic evidence only: a 101 response cannot establish
that a peer received an authoritative snapshot. Inspect the original error
and the Worker observability event for the ray identifier before deciding
whether the failure is in routing, runtime initialization or transport.

The 2026-12-07 deployments of source `47ee05fa` reproduced close code 1006
before the initial snapshot in jobs 147002682691 and 147005555252.
The root cause is unverified; the release gate remains mandatory.

On source `ed996c29`, job 147011289831 recorded HTTP 500, Cloudflare error
1101 and ray `a666cad9cc7896e3-PIT`. After a failed initial snapshot, the
paired diagnostic also sends an anonymous GET to the same disposable room's
`/membership` route. This does not issue credentials or grant access. A 403
shows that the room could respond to an HTTP request on that attempt; a 500
or timeout on both probes points toward shared routing or initialization.
Neither result proves the original cause or bypasses the mandatory socket gate.

## Independent live diagnostic

Job [146989749160](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47922241887)
verified release `76b3a26c`, including recovery at 2, 4 and 12 peers.
The first subsequently reported 1006 failures at `47ee05fa` followed
format-only changes; this is not evidence of a new room runtime regression.

The **Kinetic live transport diagnostic** workflow can run independently of
Games deploy and browser cancellations, without deploy credentials or a new
deployment. It opens one disposable anonymous room, checks the initial
authoritative snapshot, and closes the peer without editing. On failure it
runs the bounded paired probes above. The before/after release markers must
match; a changed release makes the observation inconclusive. It is not a
substitute for the exact-source 2/4/12-peer production release gate.

The independent run [47932351326](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47932351326)
observed the same live source `ed996c29` before and after both HTTP 500 /
1101 responses, at 22:17:08 UTC. The two synthetic rays are used by a separate
incident job in the diagnostic workflow. Its Cloudflare Observability query
is a dry run restricted to the Games service, those rays, a 30-second window
and at most 20 events per ray. It prints fixed exception categories only,
not raw messages, request URLs, identifiers or headers. The job needs the
existing token to have the Observability query permission; HTTP rejection
or absent matching events is incomplete evidence, not a successful recovery.

The incident query in [47934687550](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47934687550)
matched five events for each synthetic request, including exceptions in
both stateless and Durable Object execution. The initial metadata-only
classifier did not identify the exception. The expanded classifier examines
bounded structured exception/message fields as well, still emitting only
fixed categories. The original failure remains unresolved.

Suspected service quota exhaustion: new standalone live room probes now
require an explicit manual dispatch with `probe_live` enabled. The historical
incident query remains read-only. Do not rerun live capacity checks during
a quota incident; the mandatory Games release gate remains unchanged.

## Static release consistency

Games deployment [47937306856](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47937306856)
uploaded the compiled Kinetic entry script, but its subsequent HTTP
acceptance returned 404. The root cause was not established by that log.
The build now stamps the exact release identity into the entry HTML
before generating the offline asset manifest, and serves that entry with
revalidation required. Hashed assets retain immutable caching.
The production smoke requires the canonical HTML to match the release
marker and verifies every distinct compiled JavaScript reference.
The verifier allows 30 seconds for a temporary HTTP 503 on the marker and
30 seconds for each entry page and its compiled scripts to become available.
An HTTP 404 or 503 on a script referenced by the matching stamped page uses
the remainder of that page’s window. Persistent errors, mismatched releases
and invalid assets fail the gate. The checks use canonical URLs.

## Authenticated N05 recovery

The quota-guarded N05 production browser check pauses a running simulation in
the admission fixture and reconnects one authenticated participant at 2, 4, and
12 peers. The returning browser must retain its participant identity and
receive the same paused revision, run control state, and shared design.
The check still verifies the thirteenth-person and third-tab admission limits.
It reuses the existing admission room and verifies the live release commit
before and after. This is separate from hard-crash and physical-device acceptance.
