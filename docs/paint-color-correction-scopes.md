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

Full-resolution scopes, physical-device latency, all target modes,
professional reference-photo review and shared editing remain separate
acceptance gates. See the actual CI evidence for UI/browser verification.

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
