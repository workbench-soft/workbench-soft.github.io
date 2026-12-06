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
on the mean linear RGB after basic tonal correction. It returns ordinary
bounded slider values without mutating the recipe. The picker intentionally
does not infer camera Kelvin or undo advanced color-grading intent.

The detailed comparison returns exact numeric before/after values, signed
deltas and original/new curve-point arrays for the complete v2 model. Auto
compares against the immediately preceding draft; the overall session
comparison remains relative to opening settings.

This is tested engine functionality, not a visible scope panel, wired eyedropper
or device performance verification. Worker scheduling, real UI and full P25
acceptance remain required.
