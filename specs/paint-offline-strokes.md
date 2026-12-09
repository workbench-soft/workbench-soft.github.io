# Paint offline stroke recovery

## One-pager

Paint MUST retain completed local raster edits while a room socket is offline.
When connectivity returns, a fresh authenticated connection MUST merge the server
snapshot with the persisted outbox and replay edits using their original IDs.
A cancelled connection attempt MUST NOT prevent a newer connection.

## What it does for the person

- A finished offline brush stroke MUST remain visible and be saved locally.
- Reconnect MUST merge concurrent peer strokes without dropping local pixels.
- A stale state request MUST NOT block a newer online attempt.
- The editor MUST report pending edits until the durable server ACK arrives.

## User flows

1. Edit a shared image, lose connectivity, then finish another stroke.
2. The local outbox MUST persist that stroke before any upload.
3. Reconnect MUST merge peer artwork with the offline stroke.
4. A repeated request after a lost ACK MUST preserve the original operation ID.

## How it works

The Yjs update listener and room checkpoint hold local raster operations. The
room transport fetches an authenticated server state, merges pending operations
and resends each persisted commit. Disconnect MUST invalidate an in-flight
connection promise as well as its socket. Superseded promises MUST NOT clear
newer attempts.

## Limits

This change MUST preserve protocol v1 and v2 behavior, authorization checks,
outbox quotas and failure recovery. It MUST NOT silently resolve rejected
operations or treat a connection as a durable ACK.

## Changes

### 2026-12-07 Retry a superseded connection with offline strokes

- **Why** a fast offline/online transition can reuse an abandoned connect promise.
- **Changes** invalidate stale connection ownership and add socket reconnect,
  raster merge, persisted outbox and idempotent ACK regression tests.
- **Docs** retain the Paint delivery acceptance register and update feature docs
  with verified behavior only.

### 2026-12-07 Verify parallel offline and online brush edits in a real browser

- **Why** the browser suite proves offline reload and replay, but a live peer's
  concurrent stroke was not independently verified during an outage.
- **Changes** add a two-context Chromium integration scenario: disconnect only
  the editor, draw locally, draw distinct pixels on the online owner, reconnect,
  require both strokes to converge, and check the persisted outbox empties.
- **Docs** record the new browser acceptance coverage in the Paint feature guide.
- **Limits** local browser service tests MUST not be described as a physical
  device or public production acceptance run.

### 2026-12-08 Derive the exact concurrent-stroke expectation before reconnect

- **Why** a locally saved owner can still be waiting for the editor's remote
  raster update. Capturing the owner's first post-reconnect digest can pin
  a stale expected image and report a false timeout after real convergence.
- **Changes** capture baseline and both independently edited rasters before
  reconnect, require nonempty disjoint pixel changes, construct their exact
  combined RGBA image, and require both durable clients to match its SHA-256.
  Missing or overlapping edits MUST fail, not be accepted merely because the
  two peers eventually show the same image. Preserve the outbox assertion
  and the existing timeout.
- **Limits** this fixes the test's expectation race, not proof that the
  underlying synchronization is correct. The real service run remains required.

### 2026-12-10 Verify a V3 raster stroke interrupted before its first send

- **Why** the V3 browser suite covers lost correction acknowledgements, but
  does not show that a completed Canvas stroke survives a failed first send.
- **Changes** interrupt the first raster request before the service sees it.
  Reopen the saved membership, require the original request bytes to be retried,
  and verify the durable revision and rendered pixels on both peers.
- **Limits** the local Worker run MUST preserve the production V3 release gates.
