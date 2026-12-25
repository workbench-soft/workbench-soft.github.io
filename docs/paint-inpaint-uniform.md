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

The offline endurance suite adds a fresh 8 MP uniform-background document with a 400×300 magenta defect and a selection spanning the defect and clean context. The actual local worker receives a crop with a 1024-pixel maximum side. The harness observes native transfers and terminations and cancels three requests immediately after posting, then three after native replies are received but held by test-only event interception. It does not supply a simulated result or execute provider requests. Each cancellation must release its worker, leave the preview closed and preserve the active layer, history and sampled source pixels. After six cancellations, compare the full image to its original exact reference. A seventh actual request presents bounded before/after images and applies only on keyboard approval. Check the entire repaired document and exact Undo/Redo against the synthetic reference. The artifact records driver duration, worker buffer sizes, detached inputs and post-GC process/heap/DOM observations before full-image scans. [Main endurance 48039440798](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48039440798/job/147384575371) at `a75ce664256a617670c6f84958539e55876f78d6` passed all six cancellations and the successful keyboard Apply. Each native worker accepted a 1024×1024 crop with two 4,194,304-byte inputs, both detached after transfer; exactly seven workers terminated, with no remaining native repair worker. The three immediate cancellations took 225–243 ms, and the three intercepted native replies took 313–348 ms including driver overhead. Post-GC PSS after each cancellation was 666,814,464; 668,290,048; 668,412,928; 668,995,584; 669,442,048; and 669,593,600 bytes. Heap was 4.74–4.89 MB and listeners remained at 2,051. Both review images were 384×384. The successful request, preview checks and keyboard Apply took 1,655.57 ms; post-apply PSS was 740,728,832 bytes. All six full-document comparisons passed (48 million RGBA pixels checked). [Measurement artifact](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48039440798/artifacts/16157038087). These observations include browser/driver overhead and retained document history, not isolated solver latency or a portable memory ceiling. This is not representative photographic quality, physical-device or GPU acceptance.

## Exact stale-result validation without per-byte callbacks

At the 8 MP limit the existing transaction compares a 32,000,000-byte image and mask twice: before review and before Apply. The former equality invoked a callback for every byte. Aligned typed-array views now compare every 32-bit word, with an exact byte loop for unaligned or partial views. This allocates only two small typed-array views, not another raster buffer; unequal lengths and any differing channel including the last alpha byte still fail. No hash, sampling or revision-only bypass is used, and the existing identity, editability, dimensions and selection checks remain. The reproducible benchmark is `mise x -- node scripts/paint-inpaint-pixel-validation-benchmark.mjs`. An isolated Node 22.16.0 comparison on AMD EPYC 9V74 (four 32 MB comparisons per batch, five runs) measured median 1,024.74 ms for the previous callback, 115.78 ms for a direct byte loop and 27.71 ms for the proposed word loop. This is the equality helper only, excluding image readback, inference, DOM and rendering. Offset and tail tests matched all bytes. [Actual main endurance 48040515942](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48040515942/job/147388308110) at `de584bb30a6909db711b1459147209743d6d5558` passed all 48 million RGBA comparisons and seven native worker terminations with detached input buffers. The successful repair/preview/approval scenario took 620.58 ms versus 1,655.57 ms in run 48039440798 (62.5% lower, comparing separate hosted runs). Preview readiness was 337.85 ms and keyboard Apply was 150.38 ms, both including driver overhead. Post-GC PSS after the first and sixth cancellations was 667,507,712 and 670,281,728 bytes; post-apply PSS was 741,094,400 bytes. Both preview images were 384×384. [Measurement artifact](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48040515942/artifacts/16158177632). Build, service, lint and format passed; 3,009 tests passed and only exact checked-in standalone bundle equality failed. The repair restores the pinned compiler output from job 147388460515 after matching the old generated file byte-for-byte. Production remains subject to all existing gates, including the strict 90,000-byte gzip limit.

## Nonuniform synthetic repair corpus

The actual offline local worker now has three fixed reference cases: a 1024×1024 opaque gradient with a 600×500 rectangular defect, a 640×480 gradient with a clipped elliptical defect touching the left edge, and a 513×255 gradient with spatially varying alpha and two disjoint elliptical defects. The known undamaged reference is generated independently of the worker. Every outside-mask RGBA byte must be unchanged; selected RGBA MAE limits are 0.5, 3 and 0.5, with selected alpha MAE zero for opaque references and at most 0.5 for the translucent reference. Input buffers are transferred, the real native worker is terminated, and output type/size, timing and post-GC memory are recorded. An isolated Node 22.16.0 run of the existing harmonic solver on these references measured selected MAE 0.162155, 1.732605 and 0.214390 respectively (damaged-input MAE 104.375, 123.350 and 133.382), with exactly unchanged exterior and alpha MAE 0, 0 and 0.128188. These are baseline synthetic checks, not browser-run evidence or general photographic quality. The new hosted corpus runs alongside the existing end-to-end editor cancellation and history scenario, without a simulated inference reply or an external provider. [Actual hosted offline endurance](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48042318658/job/147394528075) at `99628b66edff3cbd234a55a640b7dc6866b119dd` passed all three cases with exactly the baseline errors. Worker round-trip times (including startup and transfers) were 294.5, 60.4 and 50.7 ms; selected counts were 300,000, 27,149 and 16,702. Every exterior RGBA byte was unchanged, both inputs detached in every case, result lengths were 4,194,304, 1,228,800 and 523,260 bytes, and zero repair workers remained. Post-GC PSS was 219,893,760, 219,561,984 and 219,303,936 bytes; DOM counts stayed at 2 documents, 1,277 nodes and 1,895 listeners. [Raw artifact](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48042318658/artifacts/16160061433). Build and service passed, but Pages publication was gated on two formatter changes in the new corpus script; this repair applies the exact suggestions without changing the test. The preceding release `076b1a88eb372efaeb36226cd682cd5d88d5ca29` passed 3,010 tests, all three browser build modes, large-canvas endurance and [live Chromium, Firefox and WebKit production smoke](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48041644153). No general photographic quality claim is made.

## Refine the mask without closing the floating review

The floating review previously held its active request until Apply or Cancel, so the normal mask input gate rejected even a deliberate move or subtract gesture. Primary-pointer mask input inside the stage now discards an existing staged review before routing the normal gesture, preserving the panel, method and edge blending. Move input outside the mask, pan, unrelated tools, active generation and a committing shared result retain their existing gates. Clearing a floating mask also discards its staged preview. The original request is aborted, its own cancellation lease is released and the polite status explains that repair must be run again; full target and pixel equality checks remain intact. The existing browser journey now requires keyboard generation, move, regeneration, subtract and clear without artwork or history changes, with the accessibility audit and all existing modal/selection cases. Browser and generated bundle parity remain to be verified on main.

## Recover from invalid worker replies

The Local Repair adapter accepts a transferred RGBA result only when its
typed array and byte length match the requested crop. Worker errors and
invalid replies settle the request and release its worker exactly once.
The user can retry from the open dialog with their original selection and
history. The worker adapter loads on first local repair, which removes
111 gzip bytes from the startup editor bundle (89,972 to 89,861).

Offline Chromium 134 exercised a test-injected invalid reply after the
native worker returned, verified the error and resource cleanup, then
retried the same selection with a real worker. The existing Apply and
Undo/Redo checks passed with exact artwork and no uncaught errors.

## Authorized live Gemini verification (P08 / W05)

The opt-in real-provider check exercises the existing compiled loopback editor
and authorized private launcher without intercepting or replacing its provider
responses. A fresh browser context loads only a synthetic blue image with a
magenta defect. It checks that opening the dialog sends no generation request,
cancels the first explicitly submitted request, and retries with a real
response. Preview must preserve the original artwork and history; Apply must
improve both defect and selected-region mean absolute RGBA error, preserve
every exterior RGBA pixel, and support exact Undo/Redo. No artwork from the
normal browser profile is used.

One script starts Paint with the runner, asks before the 2 paid requests and
runs the check:

```powershell
git -C "$env:WBS_ROOT\workbench-soft.github.io" pull --ff-only; powershell -NoProfile -ExecutionPolicy Bypass -File "$env:WBS_ROOT\workbench-soft.github.io\scripts\person-steps\paint-gemini-real.ps1"
```

By hand, on the authorized Windows workstation, start Paint normally with the existing
vault-backed runner configuration. With the repository's Playwright tools
available through `PAINT_BROWSER_TOOLS`, run in PowerShell from the site repo:

```powershell
$env:PAINT_REAL_GEMINI = '1'
$env:PAINT_GEMINI_EVIDENCE = Join-Path $env:TEMP 'paint-gemini-evidence'
mise x -- node scripts/paint-browser-gemini-real.mjs
Remove-Item Env:PAINT_REAL_GEMINI
```

The flag explicitly permits two synthetic generation requests (a canceled
request may still incur provider work). The browser is limited to the known
loopback origin; no direct external requests or credentials are logged. Save
the generated evidence JSON and synthetic before/after PNGs, together with
the launcher revision and provider configuration identity (not tokens).
A missing runner or a failed real reply is not a passing result. This is one
synthetic quality gate, not the complete photographic, mask, device or
provider acceptance corpus. The live check remains unverified until run.
