# Paint P25: shared correction editor integration

The [negotiated v3 session controller](paint-shared-correction-session.md)
now has a trusted editor attachment adapter. It requires explicit
consent, an authenticated session, an active caller assertion, and the
registered editor's v3 capability. It restores the local project when
the lease ends. The [versioned room coordinator](paint-shared-correction-membership.md)
invokes this adapter when the explicit client rollout gate is enabled.

The layer and composition panels capture the current epoch, revision,
target and editor lease. Their commits use the session's guarded
durable writes rather than the local mutation/history path. Undo and
redo use author-local durable history; new editing is blocked while
a write is pending, on stale revisions, or for a viewer. The shared
surface installs corrected metadata without replacing unchanged raster
canvases. Destructive baking and unsupported structural tools remain
unavailable. [Guarded raster gestures](paint-shared-raster-gestures.md)
use the same durable journal and combined author-local history.
Local selection, navigation and eyedropper tools are retained.

Startup recovery now considers the combined V2/V3 membership list and restores
only its most recently active entry. Explicit leave marks a V3 membership
inactive. A live resume replays the existing journal unchanged; rejected,
expired, pending-generation or recoverable network failures open the exact
cached projection as a read-only editor instead. A pending generation candidate
is not automatically retried. V2 resume/rejected-copy behavior and invitation
priority remain unchanged, and all V3 creation and Worker reservation gates
remain disabled in production.

The optional editor capability is loaded on demand from
`shared-v3-editor.js`. It contains no Yjs runtime and is not part of
local startup. Layer preview and panel-session preparation also use
the existing lazy correction renderer. If loading fails on the first
panel open, no project mutation occurs; reopening retries the renderer.

## Verification

[Integration CI 47795558619](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47795558619)
passed 347 tests in 126 suites, Astro and editor TypeScript checks,
React build and a real Chromium editor scenario with an axe audit.
The scenario uses controlled authenticated HTTP and socket fixtures:
it applies a layer correction, verifies displayed pixels, undoes and
redoes it, applies a composition correction, and restores local
pixels on leaving. It is not a live multi-user production test.

The generated startup bundle measured 89,944 gzip bytes against the
90,000-byte limit; the optional v3 editor measured 3,776 bytes.
Generated bundle equality and the optional module boundary are tested.

[Full verification 47797015727](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47797015727) passed all 1,718 Paint tests in 398 suites, generated v3 runtime parity, type checks, build and the complete correction browser regression sequence. The pure composition controller now resides in the engine directory, preserving the runtime architecture boundary. Unrelated pre-existing generated-module whitespace drift was left unchanged.

## Remaining release gates

[Corrected artwork sharing](paint-shared-correction-source.md) and
[transient presence](paint-shared-correction-presence.md) have separate implementation slices.
Complete reconnection/offline conflict presentation, full stroke presence,
generation transitions and the remaining device acceptance matrix. Verify real independent browsers
and physical-device acceptance against the live Worker before enabling
production v3 reservations. The service flag remains disabled.
