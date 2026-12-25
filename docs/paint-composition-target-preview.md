# Paint P25: composition target and preview capture

Companion to the [composition document integration](paint-composition-correction.md)
and [delivery specification](paint-delivery-spec.md).

The engine now plans edit, append and duplicate operations against a validated
snapshot of the document correction stack. New adjustments use stable
version-three records, existing record identities survive editing, and a
full stack or invalid index is rejected before preview allocation. The draft
recipe is independent of the captured metadata. Neutral new adjustments
remain a no-op.

The capture helper stages the actual visible composition with enabled
preceding records only, preserving source layers and excluding the selected
record and subsequent records. It then downsamples to a maximum 512-pixel
side for the existing draft preview, Auto and scopes. Revision guards apply
before rendering, between render tiles and before returning the pixels. Both
temporary canvas backing stores are released when capture finishes or fails
after staging. This deliberately reuses the full-resolution compositor for
correct blend order and masked layer corrections; latency and memory at the
8-million-pixel boundary still require measurement.

Direct regressions cover stack prefix, identity, capacity, neutral edits,
preview dimensions, compositing order and stale capture cleanup. It
introduces no startup bundle dependency.

The React panel, document capture, project recovery and export use the
composition target since the
[interactive target](paint-composition-correction.md#interactive-whole-composition-target).
Shared editing uses it only in version 3 rooms, which are off in production.
