# Paint uniform-background local repair

P08/P20: the shipped local repair worker now checks for an exactly uniform
unselected RGBA background before allocating the multiscale harmonic solver or
searching for a texture donor. The optimization also handles constant
semitransparent and canonical transparent surroundings. Nonuniform input,
noncanonical transparent RGB and all-selected regions retain the original
algorithm and errors. Known pixels, masks and source buffers are unchanged.
The existing mask compositing stage still owns feather coverage.

The reproducible benchmark is
`mise x -- node scripts/paint-inpaint-uniform-benchmark.mjs`.
It compares the actual shipped repair module against the historical harmonic
path on a 1024 × 1024 region with 640,000 selected pixels. The outputs must be
byte-identical; elapsed time is reported, not asserted across different hosts.
The fast path avoids the initial 17 MiB solver arrays and additional multiscale
allocations (the 4 MiB output remains). This is an allocation calculation,
not peak-process-memory measurement.

Initial isolated Node 22.16.0 measurement on AMD EPYC 9V74, using the
repository-identical harmonic solver and the proposed uniform helper:
median 490.40 ms to 5.04 ms over five runs, with byte-identical opaque,
semitransparent and transparent reconstruction. This measured helper path
excludes browser/worker transfer and the small dispatch/validation overhead.
The full repository benchmark and main checks remain separate evidence.
General texture, real-image quality, explicit preview/application, authorized
Gemini, cancellation under load and physical-device acceptance remain required.
