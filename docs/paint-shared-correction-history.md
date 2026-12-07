# Paint P25: durable author-local correction Undo and Redo

This increment extends the [v3 correction outbox](paint-shared-correction-outbox.md)
with a bounded, per-room and per-author history. It is a write-side
contract for the future editor session, not an enabled production UI.

Each confirmed normal correction adds its prior and resulting ordered
stacks to a target-local chain. The chain records the exact current edit
identity. Undo selects the newest applicable local edit; redo selects
the most recently undone applicable edit. A new normal edit clears
redo. Every inverse is a fresh ordinary correction transaction with a
new request ID, captured epoch and expected revision.

The inverse must match the canonical target's current edit identity,
author and stack. A peer's replacement invalidates the old chain even
if the replacement has identical recipe values. Hidden, locked or
deleted layers are not eligible. An edit after a peer replacement starts
a new chain with the actual preceding stack. No inverse crosses that
peer edit or rewinds the shared raster document.

The existing outbox's IndexedDB schema is upgraded from version one to
version two without discarding pending requests. The history store is
keyed by the same room/origin/member identity. A normal edit, undo or
redo is admitted against durable history within the same transaction
that reserves its pending request. Acknowledging a server receipt alone
does not move the history cursor. After the caller saves a canonical
checkpoint, one IndexedDB transaction advances history and removes the
matching pending request. A failed transaction leaves the original
request available for the same-ID receipt retry.

Retain at most 32 contiguous history steps and 2,000,000 serialized
characters per author/room. Evict the oldest edge of an applied chain
or drop a wholly undone chain rather than bridging an unavailable
inverse. The history reader validates every stored stack and rejects
malformed chains; a changed epoch invalidates the previous history.
The inverse preparation port ensures newly referenced old mask assets
are available before enqueueing, using the existing immutable asset
domain.

Tests use real Yjs deltas, IndexedDB through fake-indexeddb and the
controlled durable receipt fixture. Production room reservations stay
disabled. The live session must still provide canonical checkpoint
persistence, asset resolution, conflict recovery, editor Undo/Redo
controls, combined raster/correction history and generation handling.
This local correction history does not constitute a complete live
multiplayer Undo/Redo acceptance run.

## Verification checkpoint

[Branch CI 47790410559](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47790410559)
passed 57 tests across 20 suites, Astro type checking, changed-file lint
and formatting, and the 100-line source limit. All changed source and test
modules are at most 87 physical lines. The temporary verification workflow
was removed before merge.
