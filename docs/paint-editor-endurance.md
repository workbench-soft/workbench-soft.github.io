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

The extended test rejects an ordinary 4001×2000 export (above the 8 MP limit), then downloads three 4000×2000 PNGs in the recovered session. Decode every PNG and check all 48 stroke and background sample pairs, with one download per accepted request. Compare source PNG, layers and history before and after. Record download duration and post-GC process/heap/DOM observations for each attempt, with a pre-export baseline. The 24 MP AI export has a separate workflow. The extension awaits main verification; no performance threshold is inferred from these two runs.
