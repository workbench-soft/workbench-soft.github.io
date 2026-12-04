# Project PNG admission performance

The P10.2/P04.3 admission boundary retains strict PNG envelope checks while
avoiding repeated reads and long uninterrupted tasks. This is a focused loading
benchmark, not a whole-editor memory or physical-device acceptance claim.

## Decisions and defaults

- Keep the existing 8,000,000-pixel and 8,192-pixel-side limits, with a 64 MiB
  limit per encoded PNG. These bounds are checked before native decoding.
- Inspect the 33-byte header and dimensions before checking the remaining
  base64. Dimension mismatches should not scan an entire large payload.
- Scan valid base64 in 128 KiB chunks with a 6 ms work budget. MessageChannel
  yields release both ports and let browser rendering continue. No worker,
  dependency, model download or network request is added.
- Reuse successful admission of the same immutable Blob/string and dimensions
  across one open operation. The cache is scoped by the existing pixel map,
  released with that operation, and evicts failures. A pixel ID never grants
  trust to new bytes or dimensions.
- Keep the existing live status bar for loading, success, errors and cancelled
  replacement. Focus stays on the initiating control; no new visual surface or
  motion is needed for this boundary.

## Reproduce

Use the repository-pinned Node/pnpm toolchain and Playwright 1.51.1 tools:

```sh
PAINT_BROWSER_TOOLS=/path/to/paint-browser \
node scripts/paint-project-raster-benchmark.mjs \
4d14b7e3b2ffe35b7d723935c1f47510c90267f3 \
docs/evidence/paint-project-raster-after.json
```

A fourth argument selects an archived source commit without changing the
checkout. The before report uses `d8e535257c99389f055499ade895d43f9a318a43`.
The reports retain raw samples, source revision, engine/module hashes and
environment details. PNG generation and server startup are excluded.

## Measurements

Chromium 134.0.6998.35 on the shared Linux Xeon 8573C host used a real
4000 × 2000 PNG of 32,058,730 encoded bytes and 42,744,998 data-URL characters.
The recovery fixture restores 52 snapshots sharing two immutable PNGs.

| Measure                                             | Initial admission | Cache and cooperative validation |
| --------------------------------------------------- | ----------------: | -------------------------------: |
| Valid large data URL, median                        |          325.7 ms |                         310.4 ms |
| Largest animation-frame gap during valid admission  |          416.7 ms |                          16.8 ms |
| Incorrect-dimension data URL, median rejection      |          365.2 ms |                           0.1 ms |
| Header reads for 52-snapshot recovery               |               105 |                                2 |
| Cached-surface replay, median                       |           47.8 ms |                           1.7 ms |
| Complete recovery including native decoding, median |          392.2 ms |                         323.5 ms |

The approximately 28× replay improvement isolates already decoded surfaces;
native decode and garbage collection make complete-load timings noisier. Keep
the recorded distributions rather than treating one host as a device SLA.

The engine grows from 240,271 bytes / 83,210 gzip before the feature to 243,368
bytes / 84,357 gzip with the measured optimized feature: +1,147 gzip bytes.
The same five startup resource requests remain. The runtime consistency and
existing 90,000-byte gzip budget tests protect this boundary.

An experiment with anchored positive-class scanners was slower than the current
negative-character search on the same PNG: medians 383.1 and 348.5 ms versus
305.1 ms. The current scanner was retained. These comparisons preserve strict
newline/non-ASCII rejection and are recorded separately.

Evidence: [before](evidence/paint-project-raster-before.json),
[after](evidence/paint-project-raster-after.json), and
[scanner comparison](evidence/paint-project-raster-scanners.json).
