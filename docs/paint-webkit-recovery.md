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
