# Paint full-size editing endurance

The [endurance workflow](../.github/workflows/paint-endurance.yml) covers a
bounded P20/P22 synthetic workload on the compiled local React editor. It uses
the browser-wide external-network-denying proxy, never shared projects or AI.

A 4,000 × 2,000 (8,000,000-pixel) white layer receives 48 independent brush
strokes across six batches in one browser context without reloading. Each
batch exercises the existing 96 MiB history budget by undoing the last three
strokes and redoing them. Every stroke is checked against actual canvas
pixels. A read-only IndexedDB probe waits for the latest durable checkpoint,
decodes a single sample from its actual PNG, and checks original/current/history
pixel identities. Autosave remains enabled. After the final checkpoint, reload
must recover all 48 strokes, retained history, and a full-size PNG export.

The JSON artifact records driver elapsed times, exact history counts, browser
and host identity, process IDs and post-GC CDP heap/DOM counters. On Linux,
per-process proportional set size is read from smaps_rollup; unavailable
samples are null, not zero. These memory readings are observational. They
exclude a complete GPU allocation inventory and are not comparable across
different hosts. The explicit history gate is deterministic. The
[memory budgets](#memory-budgets) apply to the GitHub `ubuntu-24.04` runner only.

This complements the existing input-to-composite and large-history tests.
Forty-eight strokes are a bounded repeated-edit regression, not an hours-long
physical-device test. Larger layered or transformed projects, physical-device maximum export,
GPU memory, sessions of several hours, and manual acceptance
remain required under P20/P22. No performance or release acceptance is claimed
until the workflow actually runs and its measurements are reviewed.

## Memory budgets

The endurance job fails when a workload uses more memory than past green runs
did, or keeps growing. The baseline is the logs of 60 green main runs up to
2026-12-25 at `79be5a87`, all on the GitHub `ubuntu-24.04` runner with
Chromium 134.0.6998.35. Newer workloads have fewer runs.

| Workload        | Runs | Highest process memory |  Budget | Highest growth | Budget |
| --------------- | ---: | ---------------------: | ------: | -------------: | -----: |
| 48 strokes      |   60 |                 732 MB |  850 MB |          66 MB | 100 MB |
| 12 PNG exports  |   60 |                 833 MB |  960 MB |          36 MB | 100 MB |
| 24 moves        |   60 |                 831 MB |  960 MB |           2 MB | 100 MB |
| 24 rotate steps |   60 |                 831 MB |  960 MB |          65 MB | 100 MB |
| 6 repair stops  |   60 |                 759 MB |  880 MB |          68 MB | 100 MB |
| 3 repairs       |   60 |                 232 MB |  270 MB |           0 MB |  20 MB |
| Liquify         |   41 |                 336 MB |  390 MB |           8 MB |  20 MB |
| Smudge          |   36 |                 259 MB |  300 MB |           1 MB |  20 MB |
| Spot healing    |   33 |                 908 MB | 1050 MB |         136 MB | 200 MB |
| Retouch tools   |   17 |                 915 MB | 1060 MB |          99 MB | 200 MB |

- **Budget** the highest value plus 15%, rounded up to 10 MB. Growth is the last
  sample minus the first.
- **Noise** the process total jumps by about 65 MB between equal samples, so a
  smaller leak shows only in the calmer workloads: repairs, Liquify and Smudge.
- **Page memory** the JavaScript heap stays under 8 MB and grows by less than
  1 MB. The highest values were 6.1 MB and 0.5 MB. The page gains at most 40
  elements and 30 listeners. The highest gains were 19 and 5.
- **Check** all 60 past runs pass these limits. A lost 8 MP raster per batch adds
  32 MB each time, and the growth limit reports it.
- **Outside the limits** the first sample before each workload and memory on the
  graphics card. No limit applies on other machines.

## Long retouch session on a real photo

M06 opens a real portrait at 2,448 × 3,264 and edits it for 40 rounds in one
page, without a reload. The photo is the public domain NASA portrait
[jsc2014e037863](https://images.nasa.gov/details/jsc2014e037863), pinned by its
SHA-256. A round uses Spot Healing, Healing, Smoothing, Clone, Dodge, Burn and
Smudge once each on the face, neck, arm and hands, then 1 Liquify push. That is
320 edits with autosave on.

- **Each edit** changes the photo.
- **Each round** takes the last 3 edits back and again. The SHA-256 of all
  7,990,272 pixels matches each time.
- **At the end** the PNG has the exact pixels of the canvas. The project reopens
  after a reload with the exact picture and its 3 Undo steps.

Three sessions on 2026-12-25 on the GitHub `ubuntu-24.04` runner with Chromium
134 ([run 51767377804](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51767377804)),
960 edits in all. Each session took 10.6 to 10.9 minutes.

| Measured per session                  | Session 1 | Session 2 | Session 3 |                    Limit |
| ------------------------------------- | --------: | --------: | --------: | -----------------------: |
| Highest process memory                |    952 MB |    981 MB |  1,012 MB |                 1,170 MB |
| Growth of process memory              |      3 MB |    -61 MB |    -63 MB |                   130 MB |
| Highest JavaScript heap               |   8.21 MB |   8.21 MB |   8.21 MB |                    10 MB |
| Growth of the heap                    |   0.91 MB |   0.86 MB |   0.88 MB |                   1.5 MB |
| Growth of page elements and listeners |         0 |         0 |         0 |                       60 |
| Frame time p95, first third (n=962)   |    2.1 ms |    1.8 ms |    2.1 ms |                          |
| Frame time p95, last third (n=962)    |    1.9 ms |    1.8 ms |    2.0 ms | 50 ms, 2 times the first |

| Time of one action, n=40 per session          |          Median |               p95 |
| --------------------------------------------- | --------------: | ----------------: |
| Press of a brush, slowest tool (Spot Healing) | 33.6 to 34.4 ms |   41.0 to 45.1 ms |
| Release of a brush, slowest tool (Smoothing)  |   2.3 to 2.4 ms |     3.2 to 3.7 ms |
| Liquify Apply                                 |   847 to 880 ms |     891 to 906 ms |
| Liquify opens                                 |  96 to 2,642 ms | 2,486 to 2,728 ms |

- **Growth** is the median of the last 5 rounds minus the median of rounds 4 to 8.
  The process memory jumps by about 65 MB between equal samples, up and down.
- **Heap** it grows by about 3 KB per edit. The test page listed each draw during
  these runs, and the check empties that list now. The growth stayed, so its cause
  is open.
- **Liquify** opens in 0.1 s or in 2 to 4 s. The check doesn't tell why.
- **First main run** ([51769996362](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51769996362),
  AMD EPYC 9V45, 4 cores) passed in 7.3 minutes: 983 MB at most, 2 MB of growth, a
  heap that grew by 0.95 MB, and a frame time p95 of 1.6 ms in the last third.
- **Open** a phone, a tablet, memory on the graphics card and a session of
  several hours.

Run it with `scripts/paint-browser-soak-photo.mjs`. `PAINT_PHOTO_ROUNDS` sets
the number of rounds.

## Maximum ordinary PNG export

The 50 MP ordinary export boundary is separate from the 8 MP editable canvas
and 24 MP neural upscale limits. After the twelve 8 MP exports and settled
memory observation, the offline endurance gate downloads a 10,000 × 5,000 PNG
from the same recovered 48-stroke project. It checks the PNG signature and
exact dimensions, one additional download, all 48 scaled stroke/background
sample pairs, and unchanged source pixels, layers and Undo/Redo. The existing
50,005,000-pixel rejection remains required. The report records maximum-export
driver duration, compressed bytes and post-GC memory immediately before and
after the download, before any independent PNG decoding. These point-in-time
measurements do not establish peak memory or physical-device limits.

The [earlier local experiment](https://github.com/workbench-soft/workbench-soft.github.io/issues/1481#issuecomment-7711586109)
passed at 50 MP on Linux Chromium 134.0.6998.35 in 1,410 ms (360,311 bytes).
Main endurance [49437904482](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49437904482)
passed the permanent maximum export and all other workload checks at
`b8228dc9a252b3d655dbdb2d120e3f88ccce6c62`. The 50 MP PNG took 1,621 ms
(360,311 bytes). Observed post-GC process PSS immediately before and after
was 761,447,424 and 746,341,376 bytes, before verification decoding. The
cancellation workload also passed with two encoder calls, one executing
encoder and zero retained application-owned canvas bytes. This is a
controlled Linux browser result, not physical-device acceptance.
The optional exact-alpha encoder stays lazy in the editor adapter; keep it
outside the startup bundle while preserving the typed export loader.

## Full-resolution color scopes

The P25 browser check also opens a 4000×2000 striped project in the
disconnected compiled editor. On both layer and composition targets, native
keyboard activation must show the exact 40/40/220 red histogram percentiles
that the live preview loses. Returning to preview must restore the preview
histogram. The test compares the full rendered canvas, layer list, and
Undo/Redo availability before and after measurement, and reports any page
errors. The JSON artifact records driver time from Enter to the displayed
histogram and full-resolution label, separately for each target.

Local Chromium 134.0.6998.35 completed the layer and composition measurements
in 836 and 839 ms with external network access blocked. These are synthetic
observations for one run. Physical hardware and photographic acceptance
remain open.

## Full-size color correction Apply

On a separate 4000×2000 gradient, the offline browser applies +0.5 EV to
both the layer and composition targets. An independent sRGB calculation
checks RGBA at opposite corners. Undo, Redo and project reopen must
reproduce the appropriate complete canvas PNG, and the saved project
must retain the exact source PNG and editable exposure value.

The local Chromium 134.0.6998.35 run observed 2.08 s for layer and 2.01 s
for composition, from setting the value through dialog close. The
artifact records CDP heap and post-GC browser-process memory before
and after each Apply. This synthetic fixture uses one opaque layer and
does not establish peak allocation, long-session or physical GPU limits.

## Verified baseline and repeated export extension

[Main run 48027326128](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48027326128) at `d13afc4f11099434914a52aa41374a5ff1fd5456` and [main run 48029325759](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48029325759) at `b824d355b18f27b647973873c37d7ae7b0d0a41b` passed all 48 strokes, history bounds, recovery and PNG export on Chromium 134.0.6998.35. Median driver stroke duration was 175.89 and 174.94 ms; nearest-rank p95 was 185.07 and 191.40 ms. These include automation overhead, not pointer-to-composite latency. Post-GC process PSS from first to final batch was 719,677,440 to 720,373,760 bytes and 720,102,400 to 721,145,856 bytes, respectively. Each batch retained 3 undo states and 5 unique rasters. All 12 batch samples had 2 documents, 1,333 DOM nodes and 1,908 event listeners. The short observed window does not establish long-session or GPU memory acceptance.

The extended test rejects an ordinary 4001×2000 export (above the 8 MP limit), then downloads three 4000×2000 PNGs in the recovered session. Decode every PNG and check all 48 stroke and background sample pairs, with one download per accepted request. Compare source PNG, layers and history before and after. Record download duration and post-GC process/heap/DOM observations for each attempt, with a pre-export baseline. The 24 MP AI export has a separate workflow. No performance threshold is inferred from these two runs.

## Repeated export evidence and memory isolation (2026-12-08)

[Main run 48030453183](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48030453183/job/147353807217) at `f97790a1513477c98306cf8e4a0be64a488502bd` passed the extended three-export regression, including rejection above 8 MP, all 288 sampled pixels, exact source snapshot, and all retained Undo/Redo states. The three PNGs were each 159,165 bytes; download driver times were 218.70, 154.10 and 167.35 ms. Observed post-GC process PSS was 1,090,778,112, 1,158,149,120 and 1,255,347,200 bytes. The median stroke driver duration was 167.66 ms and nearest-rank p95 was 185.16 ms. These export measurements included the test harness decoding a full-size PNG into the same browser before each sample, so the growth cannot be attributed solely to the editor or identified as a leak. [Measurement artifact](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48030453183/artifacts/16152593476).

The follow-up extends the consecutive workload to twelve actual exports and retains only compressed downloaded bytes in the Node test driver during measurement. Log the pre-export baseline, each download's duration and post-GC memory, and one final post-GC sample after 2,000 ms of idle time (the existing download helper revokes object URLs after 1,000 ms). Decode and verify every exported PNG only after these samples, explicitly closing each ImageBitmap and releasing the small sampling canvas. Preserve all rejection, download count, source and history assertions. The decoder no longer contributes full-resolution image allocations to the measured export series. This is an observational test, not a portable memory ceiling or a complete GPU leak analysis. [Main run 48031269785](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48031269785/job/147356591673) at `d8df89437bf950fbd1a19a1aa05f3e0dc153a321` passed all twelve exports and their decoded pixels. Post-GC process PSS was 951,485,440 bytes before export, 1,023,461,376 after the first, 1,029,062,656 after the twelfth, and 1,025,925,120 after the idle window. The 5,601,280-byte first-to-last increase did not reproduce the prior decode-contaminated growth. The first driver download took 292.74 ms; subsequent downloads took 106.79–137.14 ms. [Measurement artifact](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48031269785/artifacts/16154368588). This is not proof of the absence of long-session or GPU leaks.

## Cancelled native encoding bound

Cancellation used to release only the job token; the browser's asynchronous encoder and its full-resolution canvas remained alive until the callback. Repeated cancel/reopen could start more encoders while the old ones were pending. The canonical export job now serializes native encodes and retains at most one submitted replacement snapshot, releasing it immediately if cancelled. The replacement is captured at submit time, including when shared artwork changes before encoding. An 8 MP canvas has a nominal 32,000,000-byte RGBA backing store, so the two application-owned export canvases are bounded to 64,000,000 bytes; browser encoder copies and GPU memory are not included. Existing size, filename, format, retry, stale completion and download behavior remain enforced.

Strict TypeScript 5.8.3 and Node 22.16.0 verified 1,000 cancel/reopen cycles for each stale success and failure, with two encoder calls, a 64,000,000-byte nominal peak and zero retained export-canvas bytes. These were controlled callbacks, not a physical GPU measurement. Permanent tests exercise 100 cycles per outcome. The offline endurance workflow adds eight cancelled waiting submissions with actual browser PNG encoding, a delayed callback, a changed source after submission, exact latest PNG dimensions/pixel, one save, one notification and complete canvas cleanup. [Main endurance 48032987305](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48032987305/job/147362485846) at `d56ff291e864244a7e3a91a203317dc8f1815d54` passed the controlled-callback actual Chromium PNG encoding scenario: nine cancelled and one saved, exactly two native calls, peak pending count one, nominal peak 64,000,000 bytes, zero retained bytes, one filename and notification, 4000×2000 PNG with the submitted green pixel while the source became blue. [Artifact](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48032987305/artifacts/16153379623). The Paint service also passed and deployed; Pages publication was blocked by formatting and the browser suite by stale generated bundle parity. The repair restores the exact pinned compiler output and formatter suggestions without weakening any gate.

[Main repair #1413](https://github.com/workbench-soft/workbench-soft.github.io/pull/1413) at `27ae35903315c50b549a0eeb42b6485438122e62` passed [Pages checks/build/deploy](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48033697443) (497 files, 2,997 tests), [Paint service](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48033697233), [three-mode browser quality](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48033697249) and [endurance](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48033697284), repeating the exact cancelled-export results. [Published smoke](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48034132991) passed Chromium 134.0.6998.35, Firefox 135.0 and WebKit 18.4 with engine SHA-256 `91be949d1468f88650425873ec0031dcbd8b41409bd6965d91fff94c0fac25be` matching that release. The physical device/GPU gates remain open.

## Layered transform endurance

After closing the brush/export context, open a fresh disconnected React editor with a two-layer 4000×2000 project (white paper and a 24×24 two-color object). Perform 24 Shift+Right commands in three groups of eight with exact red, blue and white samples on each translation. Observe cropped source and display draw areas, count full-size copies separately, and record driver timings, post-GC memory and the actual durable checkpoint after each group. The history must retain three previous transformations, with four distinct transformed surfaces plus the shared original and background; all retain stable layer IDs and exact translation matrices. The checkpoint probe reads metadata only, avoiding independent full-size bitmap decodes before the memory samples. Reload the actual saved project, test all three Undo/Redo states and one additional transform from the recovered immutable source, and wait for the matching durable checkpoint. This is a bounded keyboard-translation workload, not a pointer latency, rotation/scale or multi-hour endurance claim. [Main endurance 48035293019](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48035293019/job/147370390631) at `91de8d6f84f5177508d22e249554ed223e22a76c` passed the complete workload, including all six unique raster identities, exact translations and recovered 25th move. Median driver duration was 43.33 ms and nearest-rank p95 68.25 ms. Source draw area peaked at 784 pixels and composite draw area at 1,064 pixels; there were 24 source crops, 48 compositor crops, 24 full-size old-layer copies and zero full-size composite draws. Post-GC PSS after eight, sixteen and twenty-four moves was 886,053,888, 886,758,400, 887,237,632 bytes, with stable DOM/listener counts. Reload, six Undo/Redo commands and one more durable transform took 1,853.36 ms (post-recovery PSS 1,150,172,160 bytes). [Artifact](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48035293019/artifacts/16155568683). This is a driver observation, not an input-to-composite latency or proof of long-session memory limits.

### Remove redundant copy before a trusted transform

The measured 24 whole-layer copies touch 192 million source pixels before the actual cropped rendering (768 MB of nominal RGBA data, not measured memory traffic). A fresh destination is sufficient when the original footprint exactly covers a whole raster or a previous in-memory reconstruction has trusted provenance. The editor preserves the immutable prior canvas in history and draws from the existing source into a fresh transparent destination; it does not reuse a mutable history buffer. Keep full copy-on-write for shared editing, selected-object extraction, text, mismatched/unknown bounds and unverified retained source metadata, including reopened projects. The real 24-move scenario now requires zero redundant full copies and zero full composite redraws, without changing the pixel, history, recovery or crop gates. Full-size destination allocations and native browser/GPU costs remain. [Main endurance 48036489246](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48036489246/job/147374465860) at `342edf98fbbad69c564426943175d1da8e980c32` passed the actual 24 moves and recovered 25th move, with zero full-size old-layer copies, zero full composite draws, 24 source crops and 48 compositor crops. All pixel, immutable source, six-raster identity, checkpoint and Undo/Redo assertions passed. Median driver duration fell from 43.33 to 34.79 ms (19.7% lower), nearest-rank p95 from 68.25 to 47.11 ms (31.0% lower), comparing two hosted runs rather than a controlled hardware benchmark. Post-GC PSS after eight, sixteen and twenty-four moves was 887,740,416, 888,662,016, 887,457,792 bytes; DOM and listener counts were unchanged. The recovered scenario took 1680.15 ms, with 1,151,236,096 bytes post-recovery PSS. [Measurement artifact](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48036489246/artifacts/16155873634). The nominal full-copy work was removed, but no memory reduction or physical GPU acceptance is claimed. Main build and Paint service passed; site publication was blocked by one extra Markdown blank line and the exact generated editor equality gate. The repair uses pinned esbuild output from job 147374465076 after verifying the old bundle byte-for-byte, and fixes the Markdown spacing. Release verification remains separate.

### Keep the startup bundle within its existing budget

The #1417 generated engine passed exact source equality, but [the standalone bundle gate](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48037019463/job/147376272012) measured 90,203 gzip bytes, exceeding the existing strict 90,000-byte limit. The editor bootstrap explicitly populates 158 initialization-only state slots; TypeScript had emitted redundant undefined class fields before those assignments. Convert only those definite-assignment declarations to type-only declarations, preserving the state objects, explicitly initialized defaults, optional fields and initializer order. A review of the generated engine found no property-enumeration or own-property checks of these private state objects. Exact generated parity, startup, strict checks, browser/recovery and the gzip limit remain required. The [pinned compiler output](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48037774082/job/147378855277) reduced JavaScript character count by 2,074 (263,011 to 260,937); the [full-size endurance run](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48037774105) passed with the type-only declarations.

### Deduplicate canonical raster modules in the editor

The exact optimized editor output at `76a647e6d475ef499d2450d09cac65f2e9c66eb8` matched the pinned generator, but [the browser quality gate](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48037019463/job/147376272012) measured 90,203 gzip bytes against the existing strict limit below 90,000. In addition to the type-only bootstrap state repair, inspection of the actual minified output identified duplicate flood fill (509 matching characters), layer hit testing (263), raster surface allocation/copy and dirty-region union from mixed generated JS and canonical TS imports. Point the compiled editor's selection, smart-object and shared projection calls at their canonical TypeScript sources, leaving the standalone generated modules available. The build test verifies these four canonical modules contribute code and their generated counterparts do not, while keeping the exact bundle, gzip cap and lazy-module gates. The combined [pinned compiler output](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48038029382/job/147379731910) at `d906e2056febdfd1c284d0c5c98d7b4902f7c146` reduces the JavaScript character count from 263,011 to 259,801. The previous generated file matched the received preimage byte-for-byte before restoring the expected output. The [main browser prerequisite](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48038320349/job/147380738335) at `c68ad35eec97caf2011bc1e1ff61bde62b97e8bc` passed exact generated equality, canonical module contributions and the unchanged strict gzip limit below 90,000 bytes. [Pages checks and build](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48038320288) passed 499 test files / 3,005 tests; service and 8 MP endurance also passed. The subsequent main push canceled deployment and the remaining browser suite, so these checks do not establish that revision's production release.

## Repeated rotation and scale endurance

A separate fresh offline React context opens the same two-layer 8 MP fixture. The real keyboard path rotates it clockwise eight times by 15 degrees, then counterclockwise eight times, followed by four alternating 10-pixel width and height increases. An independent closed-form matrix oracle checks durable history and predicts exact opaque red, blue and white interior pixels, skipping only a conservative three-source-pixel interpolation boundary. Each step hashes the complete 128×128 affected region, checks distant background and requires a changed image. After every eight commands, inspect the latest durable checkpoint, three retained undo states, stable layer keys, six unique rasters and original/background sharing. Record driver timings, cropped and full native draw counts and post-GC memory. Non-display full draws include transformed source rendering as well as any copies, so do not label them redundant copies. Reload the saved document, verify exact region hashes for all three Undo/Redo states, then shrink the width by 10 pixels from the recovered original source and confirm its matrix and durability. This is a baseline for general affine rendering optimization, not an assertion of bounded affine draw regions, full-canvas pixel equality, or physical-device performance. Hosted results remain pending.

### Defer optional model operations and exact PNG encoding

Keep the startup bundle strictly below 90,000 gzip bytes. Load the exact-alpha PNG encoder and neural model download/removal implementation only when requested. Use the shared owner-document download adapter. Hold the existing model operation guard before loading optional modules, request persistence synchronously for downloads, and skip storage mutations when the operation loses ownership or is cancelled during loading. The new on-demand tests cover cancellation, concurrent requests, load failure and retry, sequential model download and removal of runtime keys without deleting model keys. The generated standalone modules remain available; exact generated parity and the original startup size gate are unchanged.
