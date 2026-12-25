# Paint P25: combined author-local Undo/Redo

The V3 journal now stores sparse original pixel runs alongside
ordinary raster edits. The inverse is captured from the verified raw
raster, never the corrected display or a full canvas history copy.
An IndexedDB version-four migration preserves existing correction
history, receipts and checkpoints. New raster and correction
transactions share one reservation and commit both history stores
atomically after the canonical receipt checkpoint.

Undo and redo select the eligible most recent revision across
correction, raster and layer histories. The layer history sits in its
own store since database version six. It holds up to 32 steps, each
with the old value, the new value and the Yjs identity of the field.
A peer write of that field, even with the same value, blocks the step.
Undo of an added layer also waits when a peer has painted on it.
Each raster inverse is a fresh
authenticated append with guarded epoch, revision and operation
identity. The controller checks exact current pixels before applying
an inverse and preserves other pixels and editable correction
recipes. A new normal edit clears redo across the three domains; a no-op
raster edit does not consume a history slot.

The retained raster history is bounded to 32 steps and eight million
bytes of sparse inverse data and run overhead. Unknown historical
raster drafts create a safe history boundary instead of inventing
undo data. Ownership goes by pixel. A peer write on a pixel of an
own stroke, even with the same value, ends Undo and Redo of that
stroke. It also ends Undo of the own strokes under it. Own strokes on
other pixels of the same layer keep their Undo and Redo. A peer
result counts with its whole rectangle.

Undo of an own result appends the pixels and the object record from
before it, and Redo names the stored result again. A result step ends
once a peer has painted on its layer. An own stroke under an applied
result waits until that result is undone.

Tests exercise interleaving, overlapping local strokes, exact retry
and history after reopen, peer write protection and cross-domain redo
invalidation. [Canvas gestures](paint-shared-raster-gestures.md) use
this history. Broader conflict UX, generation transitions and
production acceptance are still required.
V3 production reservations remain disabled.
