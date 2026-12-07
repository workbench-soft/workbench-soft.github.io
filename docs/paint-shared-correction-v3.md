# Paint P25: explicit version-three correction transactions

This increment extends the [shared correction admission contract](paint-shared-correction-document.md)
with real Yjs state and a private-asset registry validator. It is a
candidate protocol, not a deployed or negotiated room version.

The proposed document v3 retains the existing raster, layer and metadata
roots and adds the `paint:corrections:v3` map with a required `schema: 1`
marker. Old v2 readers still reject unknown roots. The v3 reader rejects
a missing marker, unknown targets, duplicate edit identities and malformed
or excessive metadata; it applies the existing whole-document limits and
correction asset quotas before returning an independent validated snapshot.

Each target stores an immutable edit ID, member ID and ordered correction
stack, or a null stack when cleared. Null entries retain the edit identity
rather than erasing a history basis. The client command writes one target
in a Yjs transaction using the existing captured epoch and expected revision
metadata. The caller must negotiate v3 before initialization; never migrate
an existing room by silently adding a root.

The transition validator compares actual Yjs item identities, not merely
equal values. It rejects marker replacement, target deletion, multiple
target changes, mixed raster/layer edits, forged authors, reused current
edit IDs, viewer edits and stale revisions. It returns a validated
candidate for the existing durable commit pipeline. Historical edit ID
fingerprints and durable author-local undo/redo still need integration.

The Worker admission helper additionally verifies every referenced asset
against the private room registry, including geometry, format and byte
length. The actual room transaction must also verify R2 integrity, current
membership, ordinary raster/layer transitions and durable idempotency
before publication. It must keep the correction assets pinned for history
and validate equivalent state through generation checkpoints.

Tests exercise real Yjs updates to a fresh peer, old-reader refusal,
captured command conditions, revision conflicts, clear markers,
malicious rewrites, viewer restrictions, mixed edits and unavailable
private asset references. This does not yet enable a version-three
reservation, socket or commit route. Current live room protocols and
the local correction sharing gate remain unchanged.

## Verification checkpoint

The read-only [branch CI run 47772118393](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47772118393)
passed all 26 focused tests in nine suites, Astro type checking and the
changed-file lint and formatting checks. The temporary verification workflow
was removed before merge. This does not close P25.9 or verify live v3 room
negotiation, service persistence or production deployment.

## Isolated Worker dependency verification

The first main service check exposed an import boundary problem: the
Worker installation does not install the website's Yjs dependency. The
browser and Worker now own their respective raster adapters, and share
only the dependency-free correction schema and structural base types.
The strict v2 reader still rejects additional roots. A service-package
regression bundles and executes v3 admission using only Worker dependencies.

[Branch CI 47774007376](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47774007376)
passed isolated service lint, type checking, tests, build, Wrangler dry-run,
26 focused client tests, Astro type checking and changed-file formatting.
The temporary workflow was removed before merging. No room version is
negotiated or activated by this change.
