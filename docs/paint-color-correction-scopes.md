# Paint P25 scopes and white balance foundation

All four scope outputs derive from the actual RGBA input and optional feathered
mask in one pass. Histogram and waveform bins use display-referred sRGB byte
values and Rec. 709 luma coefficients, not linear-light luminance. RGB parade
stores separate channels using the same horizontal bins as the waveform.
Vectorscope stores Cb horizontally and inverted Cr vertically; neutral chroma
is centered. Arrays store coverage-weighted counts, not precolored images.

Histogram: 256 bins per R/G/B/luma channel. Waveform and each parade channel:
128 horizontal bins × 256 signal bins (low-to-high). Vectorscope: 128 × 128
density bins. Alpha and selection coverage are multiplied; empty coverage gives
zero densities. Clipping reports all-black/all-white and any-channel low/high
counts. All counts are exact across the admitted 8M-pixel limit; the UI must
label these units, run calculations off the main interaction path, and reject
stale scope responses. A caller may supply a downsampled preview but must
distinguish it from full-resolution measurement.

The gray picker samples an editable target around an explicit coordinate
(default radius two pixels), rejects clipped or transparent centers, refuses
strong chroma, and solves the existing relative temperature/tint gain equations
on the mean linear RGB after basic tonal correction. The selected center must
itself pass coverage, raw-channel, corrected luminance/clipping and chroma
admission; valid surrounding pixels cannot hide an invalid click. Neighbors
use the same admission and contribute only if individually usable and
near-neutral (maximum/minimum linear RGB ratio at most 1.8). This keeps
colorful adjacent objects from biasing a gray sample. It returns ordinary
bounded slider values without mutating the recipe. The picker intentionally
does not infer camera Kelvin or undo advanced color-grading intent.

The detailed comparison returns exact numeric before/after values, signed
deltas and original/new curve-point arrays for the complete v2 model. Auto
compares against the immediately preceding draft; the overall session
comparison remains relative to opening settings.

The React analysis column now exposes the four scopes, separate before/after
selection, coverage-weighted clipping percentages and numeric histogram
percentiles. The display explicitly describes preview-resolution sRGB
measurements and logarithmic density. The section creates a local Worker only
when opened; one job runs with a single latest waiting job. Typed arrays are
transferred to the UI, obsolete replies cannot replace newer values, and
closing the section terminates the worker. A worker failure or five-second
watchdog falls back to the same bounded preview calculation.

The white-balance section displays the original preview for mouse/touch
sampling and provides zero-based X/Y coordinates plus a keyboard-operable
sample action. Accepted proposals modify only draft temperature/tint and
enable the correction. Rejected samples preserve the existing draft. The
parent dialog still owns Apply/Cancel; no sampling commits original pixels.

## Bounded full-resolution measurement foundation

The engine now supports exact scope measurement from contiguous full-width
row strips, each at most 65,536 pixels. All strips contribute to one density
accumulator in the original row order, so the horizontal bins, clipping and
fractional coverage match the existing whole-image calculation exactly.
Invalid geometry, gaps, duplicates, oversized strips and incomplete images
are rejected. The asynchronous reader checks a caller-owned revision and
cancellation guard before and after reads, yields between strips, and
returns only complete results. The caller must own the source and recipe
snapshot and must not reuse a live mutable raster without a revision guard.

This is a prerequisite for a full-resolution editor/React measurement port;
the current panel still displays explicitly labeled preview measurements.
The reader can accept original or already corrected row pixels, but it does
not itself capture editor targets, render a draft, or schedule a worker.

Isolated verification on Node 22.16.0 / TypeScript 5.8.3 strict (2026-12-08):
all seven independent tests passed, with exact comparisons against the prior
whole-image implementation at five dimensions, including 4000 × 2000 and
8192 × 12. The 8M-pixel case requested 125 strips and yielded 124 times.
Maximum RGBA plus mask input per strip was 320,000 bytes versus 40,000,000
bytes for the complete input (125× less staged pixel data); this excludes
the existing source, scope arrays, allocator/GC overhead and canvas memory.

A CPU-only alternating benchmark with a preallocated synthetic source,
100 measured preview pairs after 30 warmups, gave 512 × 512 one-shot
median 6.808 → 6.856 ms, p95 8.017 → 9.307 ms. At 4000 × 2000, ten
measured pairs after three warmups gave whole-image versus tiled median
221.953 → 238.213 ms, p95 230.422 → 256.289 ms, using subarray views and
a zero-delay test yield. This is not a browser latency or memory SLA;
the default asynchronous yield and real pixel readback costs are separate.

### Full-size layer and composition target adapters

The layer/selection reader captures original canvas rows, renders only the
preceding enabled adjustment records, and uses the exact retained feather
mask in image coordinates. The composition reader uses the production layer
compositor in a translated strip-sized destination, retaining visible-layer
ordering, opacity, blend modes and layer adjustments. It then renders the
preceding composition stack and performs the same Canvas alpha roundtrip
as the staged display. Both readers snapshot recipes before yielding and
apply the selected enabled draft with the ordinary raster engine. Later
adjustments are excluded, just as in the panel's selected-record preview.
The revision/cancellation guard is required; source canvases remain owned
by the editor. Composition releases its temporary destination and scratch
canvas in a finally block, including cancellation.

On 2026-12-08, an isolated strict TypeScript 5.8.3 build of these modules
and their actual dependency graph passed. The permanent browser fixtures
ran in local Chromium 144.0.7559.96 via a small inline module loader (not
the pinned esbuild/browser suite). All 14 scenarios passed: five layer/
selection cases, including mutable-recipe snapshot isolation and a resized
source, plus eight exact before/after composition cases across source-over,
multiply, destination-in and copy, and a cancelled composition case. All
density arrays, coverage and clipping match the independent full-size
reference rendering. At 517 × 265, the largest observed strip canvas was
65,142 pixels; all 18 temporary canvases were reset to zero dimensions.
This is functional Canvas evidence, not a cross-device latency or memory SLA.

The browser-quality suite now builds these fixtures from source. The target
adapters are not yet exported by the generated renderer or connected to
the editor session/UI; the current panel still uses preview measurements.
No production runtime bundle or startup import changes in this checkpoint.

### Explicit full-resolution request UI contract

A correction session can expose a typed `fullScope` capability containing
the original target width and height and an asynchronous measurement
function accepting the selected before/after view and an AbortSignal.
Absent or invalid capabilities keep the existing preview-only experience.
The panel validates geometry and all density/coverage counters before
displaying a full-size result, without allocating another image.

Live preview remains the default. The explicit Measure full resolution
action switches to a separately labeled result, suspends preview scope
calculation and provides Return to live preview to cancel or retry. Editing
either the draft or selected comparison retires the full-size request and
returns to preview. Closing the scope section, switching records or
committing the session cancels work; a restored capability cannot restart
a retired intent. Cancellation is cooperative in the editor and suppresses
late success or failure in the UI even if the provider ignores the signal.
All seven additional strings are translated into the nine editor languages.

The independent Node 22.16.0 tests passed eight request lifecycle cases
after strict TypeScript 5.8.3 compilation, including same-turn cancellation,
late success and error, stale replies, malformed density totals, supersession
and synchronous failure. The permanent Vitest tests and Chromium scenario
exercise the boundary with a controlled test capability; the browser
scenario includes native keyboard activation, focus, error/status and axe
checks. The pinned React/browser run remains necessary. The existing
generated editor does not yet advertise this optional capability: connecting
the real target adapters and rebuilding the generated renderer/engine is
still required before the feature is available in production.

### Real correction session integration

The canonical layer-session factory and both local/shared composition
session paths now attach the full-size capability using the original target
captured by the editor. The selected layer's preceding records and exact
selection mask, or the captured composition layers and preceding document
records, remain editor-owned. A measurement epoch and the captured revision
guard reject obsolete work during reads and before publication. Starting any
new measurement or a commit attempt retires the previous epoch; an unsuccessful
commit does not resurrect old work. Apply, remove, reorder, bake and cancel
retain their existing history/transaction implementation. Unsupported geometry
keeps the preview-only session. The full-size renderer stays lazy.

Strict TypeScript 5.8.3 compiled the new adapter and its actual engine/type
dependency graph. Eight Node lifecycle tests and eight actual Canvas session
scenarios in Chromium 144 passed in an isolated harness. The new permanent
browser checks additionally exercise a 1024 × 130 striped project: the
full-resolution layer and composition histograms must retain 40/40/220
percentiles that the resampled preview loses, and the original source pixels
must remain unchanged. The pinned generated bundle parity and browser tests
must run before this draft can ship. No generated assets have been edited by
hand; the pinned esbuild 0.28.2 and repository checkout are unavailable in
the cloud execution environment. Run the repository's pinned
`mise x -- pnpm paint:engine` on the integration branch, commit the generated
assets, and verify the existing renderer gzip budget and startup import gates.

Physical-device latency, real photographic reference review, authenticated
shared-session behavior and final independent acceptance remain separate
gates. See actual CI evidence for UI/browser verification.

Scope replies are checked before publication for exact typed-array geometry,
finite nonnegative densities and bounded coverage/clipping counts. Every
histogram, waveform, parade channel and vectorscope must sum to the reported
coverage. The relative tolerance is four times machine epsilon times the input
pixel count, allowing positive weights to accumulate in different orders;
zero coverage requires zero density. Clipping cannot exceed coverage, and
all-channel clipping cannot exceed its corresponding any-channel count. An
invalid current reply retires the worker and retries the bounded local calculation.
Old request IDs cannot displace a new scope measurement.

The shared preview/scope runner also coalesces waiting views before the
synchronous CPU fallback starts, avoiding obsolete scope calculations while
preserving the latest request and the existing cancellation contract.
