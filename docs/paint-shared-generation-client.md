# Paint P17/P18/P25: durable V3 client generations

The experimental V3 session checkpoint command requires an explicit
`enableCheckpoints: true` option. The public coordinator does not enable
it yet, and the separate Worker generation binding remains default-off.

The producer uses the receiver's verified **raw** projection and effective
layer metadata. It stages only bases with raster operations (unchanged
bases and existing mask/original assets are reused). It constructs a
fresh epoch with exact live layer and composition adjustment entries,
without rendering/baking corrections or mutating the old Yjs document.
Both the client and Worker admit the candidate against the exact basis;
the Worker independently compares the reconstructed raw pixels.

The member-scoped IndexedDB journal upgrades additively to version 5.
Ordinary correction/raster commands and generation requests use mutually
exclusive transactions. The generation entry contains the original basis,
fresh document and immutable request ID. Before transmitting, the client
checks authenticated membership/revision and uploads only missing staged
assets. Lost responses retry the exact request ID and bytes; if the server
has advanced, receipt lookup does not upload old assets again.

The receipt is persisted separately from publication. Adopting a verified
newer canonical checkpoint atomically clears both author-local histories
and the acknowledged generation entry. Unacknowledged regular edits or
generation requests block the handoff instead of being silently removed.
A newer-epoch membership is only persisted after the canonical projection
is saved and attached; recovery can read the already saved newer checkpoint
if a crash occurs between those transactions. Explicit reconnect/resume
refreshes membership, negotiates the new epoch and opens a fresh receiver.

Tests cover ownership, cross-tab exclusion, exact receipt matching, old
epoch rejection, raw-pixel and correction parity, lost-response replay,
crash-window recovery and continued editing/Undo in the new epoch.

The separately gated `enableRestores: true` session capability lists the
retained generation for authenticated members. A restore is explicit:
the selection binds the retained epoch and revision and the current epoch
and revision. Before staging, the client rechecks that exact listing,
admits the authenticated historical snapshot, and verifies its dimensions,
layer count and asset bytes (including correction masks). Only writers can
restore. The retained projection supplies the raw pixels and editable
corrections; the current canonical state is the request precondition and
recovery basis. The journal stores both bases and the exact request with
`retainPrevious: true`; recovery re-admits both snapshots and retries the
same request ID and bytes. The Worker independently verifies the retained
artwork and retains the superseded current state. Viewer listing is
read-only. No public coordinator setting or production flag is enabled.

The public checkpoint button, confirmed generation-rejection UX,
retained-generation copy/restore UI, resize admission, real multi-device
acceptance and production enablement remain gated.
