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
different hosts. The explicit history gate is deterministic; memory drift
thresholds need measured baselines before becoming portable regression limits.

This complements the existing input-to-composite and large-history tests.
Forty-eight strokes are a bounded repeated-edit regression, not an hours-long
physical-device test. Larger layered or transformed projects, maximum export
limits beyond the canvas, GPU memory, long sessions, and manual acceptance
remain required under P20/P22. No performance or release acceptance is claimed
until the workflow actually runs and its measurements are reviewed.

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

After closing the brush/export context, open a fresh disconnected React editor with a two-layer 4000×2000 project (white paper and a 24×24 two-color object). Perform 24 Shift+Right commands in three groups of eight with exact red, blue and white samples on each translation. Observe cropped source and display draw areas, count full-size copies separately, and record driver timings, post-GC memory and the actual durable checkpoint after each group. The history must retain three previous transformations, with four distinct transformed surfaces plus the shared original and background; all retain stable layer IDs and exact translation matrices. The checkpoint probe reads metadata only, avoiding independent full-size bitmap decodes before the memory samples. Reload the actual saved project, test all three Undo/Redo states and one additional transform from the recovered immutable source, and wait for the matching durable checkpoint. This is a bounded keyboard-translation workload, not a pointer latency, rotation/scale or multi-hour endurance claim. Results are pending the hosted run.
