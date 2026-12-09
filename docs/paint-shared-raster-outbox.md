# Paint P25: durable V3 raster outbox

The V3 session exposes an internal revision-guarded raster command.
A raster draft uses a new explicit journal envelope version with the
same bounded identity, original canonical base and exact Yjs delta.
The previous correction draft format is unchanged. Both kinds share
one IndexedDB pending slot per authenticated room member; competing
tabs cannot persist two outstanding commands.

Before sending, the journal re-admits the stored raster delta against
its original document and checks the patch identity and unchanged
correction metadata. No bearer credentials are persisted in the
draft. Existing asset and request receipt processing is reused. A
lost response retains the original request; reconnect sends the
same bytes and ID. The pending entry is removed only after the
receipt and a durable canonical checkpoint containing the exact
immutable raster operation. Cached recovery can reconstruct the
unsent artwork from the original draft.

The [combined author-local history](paint-shared-combined-history.md)
now orders raster patches and correction edits by their durable
revisions. Gesture tools are not yet enabled. V3 production room
creation remains gated.

The session tests cover durable raster writes, exact lost-response
retry across reopen, competing journal reservations, revision
conflicts, correction preservation and checkpoint contents.

The authenticated browser suite also interrupts the first V3 raster commit
before it reaches the local Worker. It requires the author's saved membership
to resend the same request after reopening, obtain one durable acknowledgement
at the next revision, and render the same updated pixels as the online peer.
