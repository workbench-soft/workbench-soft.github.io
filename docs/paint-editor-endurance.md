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
