# Paint P25: shared adjustment asset and recipe foundation

This is a preparation slice of [P25.9](paint-delivery-spec.md), not an active
room protocol change. Local layer, selection and composition adjustments are
still blocked from sharing until the server admission, editor projection,
authorization, history and generation paths are integrated.

The shared adjustment codec retains the existing version-three ordered
record schema, stable IDs, finite recipe values and enabled flags. Legacy
local records receive the existing deterministic legacy ID. Instead of
embedding large base64 selection masks in Yjs metadata, masked records carry
their original cropped geometry and an immutable asset digest. Whole
composition records cannot contain selection masks.

Version-two result masks are binary and MUST NOT be reused for partial
feather coverage. The codec uses the existing raw RGBA asset format with
zero red, green and blue channels and the exact original 8-bit coverage in
alpha. Its asset identity is computed by the existing geometry-bound
version-two domain function. Restore verifies geometry, length, digest and
canonical channels before reconstructing the local mask. Repeated coverage
at different positions shares the same immutable asset; different geometry
has a different identity. This compatibility representation uses four
bytes per mask pixel, not one; an efficient dedicated coverage format may
be introduced only with coordinated protocol support.

The caller supplies a local staging port and an authorized read port.
No upload, room mutation or permission escalation occurs inside the codec.
The existing transaction owner MUST provide a current-target guard and
handle staging cleanup, consent, room byte limits and durable acknowledgement.
The codec checks that guard before and after asynchronous asset work.
Metadata is validated before reads, and asset geometry conflicts are
rejected before any restoration. The returned asset map is intended for
integration into the existing room asset accounting, not as a replacement
for the server's quotas or membership checks.

Direct regression suites exercise exact feathered coverage, domain
separation, placement deduplication, digest and geometry rejection,
canonical byte validation, recipe ordering, disabled state, legacy identity,
and stale revision failure. These are contract tests, not proof of
peer convergence or actual authorized transport.

Next: integrate the negotiated shared schema and private asset references
with server validation, generation/checkpoint equivalence, actor-specific
guarded updates and undo, editor projection, recovery and fresh-device
acceptance. The current version-one and version-two room schemas remain
unchanged; existing clients cannot accidentally receive new metadata.
