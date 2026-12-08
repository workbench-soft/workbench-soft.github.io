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

## Real texture repair regression

The browser suite now exercises a separate nonuniform periodic reference, with
an authored 4×4 defect in a 128×96 project. It uses the actual local texture
worker and no simulated reply. The test requires all 12,288 RGBA pixels to
match the undamaged reference after keyboard Apply, with named Before/After
images, unchanged source/history during preview, an axe audit, and exact
Undo/Redo. The edge-blending Off option isolates exact translated donor
matching. The three browser build modes retain their existing checks. This
synthetic proof does not establish arbitrary photographic or Gemini quality;
results and timing must come from the actual main browser run.

## Large repair-worker cancellation and restart

The offline endurance suite adds a fresh 8 MP uniform-background document with a 400×300 magenta defect and a selection spanning the defect and clean context. The actual local worker receives a crop with a 1024-pixel maximum side. The harness observes native transfers and terminations and cancels three requests immediately after posting, then three after native replies are received but held by test-only event interception. It does not supply a simulated result or execute provider requests. Each cancellation must release its worker, leave the preview closed and preserve the active layer, history and sampled source pixels. After six cancellations, compare the full image to its original exact reference. A seventh actual request presents bounded before/after images and applies only on keyboard approval. Check the entire repaired document and exact Undo/Redo against the synthetic reference. The artifact records driver duration, worker buffer sizes, detached inputs and post-GC process/heap/DOM observations before full-image scans. Results remain pending main CI; this is not representative photographic quality, physical-device or GPU acceptance.
