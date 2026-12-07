# Paint P25: shared adjustment document and edit admission

This slice extends the [shared adjustment asset foundation](paint-shared-correction-assets.md)
without changing the active version-one or version-two room wire format.
It prepares one canonical document-level adjustment state containing a
composition stack and a bounded list of stable layer IDs with their own stacks.
Layer entries are sorted by identity; recipe order remains unchanged.
Tombstoned layers retain adjustment metadata for future undo and recovery,
while unknown or duplicate layer identities are rejected.

The admission helper starts with the existing validated room snapshot's
immutable raster, result-mask and retained-original asset references. It
accounts for correction masks in the same 512-asset and 512,000,000-byte
room budgets, rejects conflicting formats or geometry and deduplicates
identical references across layers. Composition stacks cannot contain masks.
The returned candidate and asset map are independent of the input state.
Asset integrity and authorization still belong to the actual private room
transaction and must be checked there before publication.

The edit admission helper accepts only an authenticated owner or editor
role from the transaction owner, exact current epoch and revision, and a
known target. Hidden, locked, deleted and unknown layer targets are rejected.
Composition adjustment is non-destructive and does not change protected
source layers. Requests may add, replace or remove the target stack; a
canonical no-op does not require a new edit. The helper returns the previous
stack and exact captured preconditions for integration with the existing
durable transaction and author-local history. No network, storage, upload,
or room mutation occurs in these pure helpers.

Tests cover full-document admission, asset accounting, quota and geometry
rejection, tombstones, protected layer restrictions, viewer denial,
stale epochs and revisions, scope isolation and no-op/removal behavior.
Server/client negotiation, actual durable transaction binding, generation
checkpoint equivalence, shared projection, author-local undo/redo and
recovery remain required. Corrected projects are still intentionally blocked
from live sharing until those paths pass real service and browser acceptance.
