# Paint WebKit recovery compatibility

The production smoke for [#850](https://github.com/workbench-soft/workbench-soft.github.io/pull/850)
reported native IndexedDB `UnknownError` while preparing Blob data, including direct synthetic
recovery writes.

Recovery first uses the original Blob record format. Only the exact WebKit Blob preparation failure
triggers a new atomic transaction with PNG ArrayBuffers, preserving project, baseline, undo/redo and
retained source metadata. Subsequent writes in that editor session reuse the successful encoding.
Readers accept both representations without a database-version change. Admission and canvas limits
remain in force. Quota and unrelated storage errors still fail visibly; no existing record is deleted.

Older releases cannot decode ArrayBuffer recovery layers. Before rolling back to a reader without
this compatibility path, export affected local projects to portable project files and preserve their
browser storage; do not downgrade blindly. The fallback is scoped to failing storage engines, not
a global data migration. Review physical Safari and offline restart before final acceptance.

A passing candidate matrix is not proof of deployment or real-device Safari. Separate published
smoke, physical-device evidence and independent review remain required.

WebKit also failed the selection feather edge test because Canvas 2D blur did not produce partial
coverage. The new pixel probe checks actual rendered blur, retaining the native fast path when
supported. Otherwise three separable box passes approximate Gaussian coverage with two byte
buffers and linear work. The mask still has its original hard boundary and partial coverage cannot
increase. The passes use the radius once and the radius less 1 px twice, so their combined spread
matches a Gaussian of the chosen Feather. The remaining difference is a few levels out of 255, and
more at 1 or 2 px. See X08 in the [exact raster spec](../specs/paint-exact-raster.md).

The integrated writer retains version-two project and color-correction metadata; the added
regression checks preservation across current and baseline snapshots. The fallback changes
only stored raster bytes, not the correction parameters or project schema.
