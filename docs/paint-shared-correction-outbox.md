# Paint P25: durable client correction outbox

The [v3 projection](paint-shared-correction-client.md) now has a guarded
write-side counterpart. An edit is captured against an admitted room
state and staged through the existing immutable asset port. The writer
checks membership role and target availability before staging a mask,
checks the captured revision again after each asynchronous preparation,
and constructs a real Yjs correction transaction in a private document.
No speculative edit is published to the accepted canvas.

The outbox stores the exact original base and delta, command identity,
room, service origin, author, epoch and expected revision in a separate
IndexedDB database. It stores no bearer token. A read-write transaction
allows only one pending command for a room/member identity, including
across tabs. Before sending or restoring a draft, the client re-admits
the original Yjs transition and derives its asset manifest. The original
request must never be silently rebased.

The sender uploads new immutable mask references before posting the
commit. It validates the exact durable server acknowledgement and records
its receipt. A network failure, invalid response or failed upload leaves
the pending request intact. After reopening the journal, a retry sends
the same bytes, request ID and revision. The service's durable receipt
mechanism prevents duplicate effects even if the original response was lost.

A matching receipt is necessary to remove the command. The session
controller must also durably save a canonical room checkpoint at or beyond
the acknowledged revision before calling completion. The journal does not
yet implement the live controller, conflict UI or automatic offline replay.
A definitively rejected request remains available for recovery; it must
not be retried with changed preconditions or silently discarded.

Tests use the real IndexedDB API through fake-indexeddb, real Yjs deltas
and a controlled HTTP receipt fixture. Actual Worker restart and durable
receipt behavior were separately verified in the v3 service suite. These
are not live editor or multi-device acceptance tests. Production v3
reservations remain disabled until those integration and generation gates,
including author-local history, are completed.

## Stroke queue

Database version 7 keeps finished strokes behind the one pending request. Each
entry holds the operation ID, the new pixels and the pixels under them. The
confirmed document under the strokes is stored once per revision. The queue
stops at 500 strokes or 64 MB, and a full disk is reported as a storage error.
The cached copy shows and exports the queue. A new generation refuses to start
while strokes wait. The design is in the
[remaining work](../specs/paint-remaining-work.md#design-of-c10).

Each finished stroke goes through this queue, with or without a connection:

- **Draw** the raster tools stay on in the offline and connecting states. The
  editor shows the confirmed document with the waiting strokes on top.
- **Send** a connected room sends the oldest stroke first, one request at a
  time, encoded against the newest confirmed document. A lost reply repeats the
  exact request.
- **Overlap** a peer edit on the same pixels turns the stroke into the rejected
  draft. The later strokes stay queued and count as waiting.
- **Older base** the service refuses a request when any peer saved first. If the
  pixels under the stroke are the same, the stroke returns to the front of the
  queue and goes out with its ID on the newest document. After 5 refusals in a
  row the room waits like after a lost network.
- **Stroke under way** an incoming change waits until the person lifts the
  pointer. It shows at once if it locks, hides or deletes the layer under the
  stroke, which ends the stroke.
- **Undo and Redo** work on own strokes without a connection and wait in the same
  queue. An Undo goes out only if no peer has painted on its pixels. Otherwise it
  is dropped, and the peer's pixels stay.
- **Refused** commands that need a confirmed revision wait for the connection.
  A revoked or expired member can't draw, and the cached copy still exports the
  waiting strokes.
- **Full** a full queue or disk shows the storage error. Drawing opens again
  after an older stroke is sent.

The room goes offline as soon as the browser reports that the network is gone.

## Verification checkpoint

[Branch CI 47784319105](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47784319105)
passed 48 tests across 15 suites, Astro type checking, changed-file lint
and formatting, and the 100-line source limit. All changed source and test
modules are at most 79 lines. The temporary workflow was removed before merge.
