# Paint P25: negotiated correction session controller

This increment connects the [v3 projection](paint-shared-correction-client.md),
[durable outbox](paint-shared-correction-outbox.md) and
[author-local history](paint-shared-correction-history.md) to a single
authenticated session lifecycle. The controller requires explicit
consent and an active editor lease assertion. The [editor adapter](paint-shared-correction-editor.md) and
[versioned membership lifecycle](paint-shared-correction-membership.md)
attach it to the room controls behind the explicit rollout gate.

The session negotiates paint.v3 with an origin-bound one-use ticket.
It processes initial state and consecutive durable updates in a
serialized queue. Updates already included in an authenticated HTTP
refresh are skipped; a revision gap requires a fresh canonical state.
Unexpected messages stop the transport; access denial blocks further
writes and closes the connection. Presence messages do not yet drive
the editor's presence UI.

Before publishing a projection, the receiver verifies private assets
and saves a canonical checkpoint in IndexedDB. Checkpoints are scoped
by service origin, room and member and cannot regress in revision or
replace a same-revision document with different bytes. Transient peer
presence and bearer tokens are excluded from the checkpoint. Existing
version-one and version-two outbox records are preserved by the
version-three database upgrade.

Edit, undo and redo commands use the same guarded write preparation,
immutable private asset cache and exact request journal. A reconnect
first admits authenticated canonical state and retries the original
pending command. A known receipt can be reconciled without sending the
commit again. The history cursor advances only when the matching
receipt and saved checkpoint are available in the same IndexedDB
transaction that removes the pending request. Stale previews and
conflicting pending edits are rejected rather than silently rebased.

The session publishes status for connection phase, revision, pending
writes, busy state, errors and inverse availability. New edits require
a ready authenticated connection. Leaving cancels the transport and
asset work and drains outstanding operations before closing storage.
V3 asset data is isolated from legacy room enumeration.

## Verification

[Branch CI 47792878394](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47792878394)
passed all 341 collaboration and shared-editor tests across 122 suites,
Astro type checking, changed-file lint, formatting and the 100-line
source limit. New lifecycle tests use real Yjs and IndexedDB semantics
through fake-indexeddb, private asset HTTP fixtures and controlled socket
frames. The real Worker protocol was verified separately; these are
not yet live multi-browser or physical-device acceptance tests.

## Remaining release gates

Production v3 reservations remain disabled. Attach this controller to
the editor's consent/lease, surface and correction controls, combine
raster and correction command history, implement versioned creation
and recovery UX, reconnect policy, offline conflict resolution and
generation checkpoint/resize/retention. Real browser and production
acceptance must pass before enabling v3.
