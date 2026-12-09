# Paint shared V3 resize

## One-pager

An explicit resize that replaces a shared canvas with an upscaled raster MUST
advance the shared generation. The previous generation MUST retain its raw
artwork, editable corrections and private assets for recovery.

## Admission

- The Worker MUST require the experimental V3 generation binding and an
  authenticated writer with the exact current epoch and revision.
- The candidate MUST change dimensions and start with one new ordinary layer
  authored by that writer. The submitted result MUST use the usual private
  asset geometry and integrity checks.
- The replacement MUST contain no prior editing history, retained editable
  objects or correction records. Upscale uses the rendered composition, so
  carrying the old corrections forward would apply them twice.
- The Worker MUST atomically retain the previous generation and acknowledge
  the replacement. Retrying the same request MUST return the original receipt.
- The existing V3 restore MUST recover the unflattened original. The rollout
  MUST remain gated until the browser wires the replacement action and gives
  an explicit confirmation describing the new raster and retained original.

## 2026-12-10 Worker admission

Add direct Worker coverage for permissions, candidate shape, exact retry,
private mask retention and restore after restart.

## 2026-12-10 Existing editor replacement

The existing shared Upscale action MUST bind its source to the open V3
room, epoch and revision before starting. Confirming Apply MUST journal
the candidate, submit it unchanged and open the next epoch only after
the exact durable receipt. A stale or unacknowledged candidate MUST stay
recoverable without overwriting the server's artwork.
