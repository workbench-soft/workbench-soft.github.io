# Paint editor startup performance

## Published React editor

The live editor at `workbench-soft.com/paint/` has working React controls after
428.6 ms at the median. Ready means that the tool palette, the side panel, the
layer list and the Color correction button answer. Then a real brush stroke must
draw.

Each cell is the median, then the p95, of 20 starts in milliseconds. Each start uses
a new browser context with an empty cache. Measured on 2026-12-25. Machine: Windows 11
laptop, Intel Core Ultra 9 275HX, headless Chromium 134.0.6998.35, other work
running at the same time.

| Measurement             | Local build   | Local, CPU 4 times slower | Live site       | Live, CPU 4 times slower |
| ----------------------- | ------------- | ------------------------- | --------------- | ------------------------ |
| First paint             | 88 / 176      | 224 / 508                 | 236 / 1,460     | 376 / 1,344              |
| Largest paint           | 124 / 420     | 512 / 1,300               | 256 / 1,460     | 476 / 1,344              |
| Canvas and layer list   | 113.3 / 254.8 | 1,042.8 / 1,547.9         | 319.2 / 2,912   | 776.8 / 2,411.1          |
| React controls ready    | 183.2 / 411.8 | 2,041.3 / 4,080.6         | 428.6 / 3,045.9 | 1,534.8 / 2,486.8        |
| Long tasks beyond 50 ms | 13 / 171      | 1,470 / 3,490             | 80 / 2,744      | 882 / 1,991              |

- **Download** 6 scripts of 244.35 KB and 5 style files of 13.89 KB, both after
  gzip.
- **New browser process** its first page took 755.6 ms locally and 1,501.2 ms on the
  live site. The table leaves that start out.
- **Limits** the p95 of the React controls is at most 2,000 ms, or 6,000 ms on the
  slowed CPU. First paint is at most 1,000 ms and 2,500 ms. Scripts stay under
  270 KB and styles under 20 KB.
- **Outside this check** phones, slow mobile networks and Safari.

The `startup` job of the
[performance workflow](../.github/workflows/paint-performance.yml) checks the limits on
main. To run it, build with `pnpm paint:build` first:

```sh
PAINT_BROWSER_TOOLS=/path/to/browser-tools PAINT_BROWSER_DIST=1 PAINT_BROWSER_ROOT=dist-paint \
  node scripts/paint-perf-startup.mjs
```

`PAINT_STARTUP_URL=https://workbench-soft.com/paint/` measures the live page. It has
no limits, since the network is part of the result.

## P20 native Upscale views

The fallback model list and result preview load on the first native Upscale
update. Their views share one lazy entry. React renders the same state with
its existing components. With the pinned esbuild and Node 24.24.0, the
startup bundle decreased from 89,908 to 89,602 gzip bytes. The local bundle
measurement leaves the existing 90,000-byte check in place.

## Editor bundle baseline

Measured on **2026-12-05, Australia/Sydney**, against local source revision `c50118619dac39f113695b596cf5b58f0aa49cf2`. This compares the saved pre-extraction editor adapter with the generated bundle, using the **same final static shell and runtime helpers**. It is a local browser measurement, not a PR, deployment or production-performance claim.

Across 15 fresh browser contexts per variant, median editor readiness changed from **275.3 ms to 72.0 ms**. Startup JavaScript requests changed from **215 to 1**, and decoded JavaScript decreased by **48.0%**. All 30 samples initialized without errors and accepted a real brush stroke immediately after measurement.

The [complete evidence JSON](evidence/paint-editor-startup-c501186.json) retains every sample, environment details, exact hashes, quantiles and one resource inventory per variant. Each inventory was verified identical across all 15 samples before deduplication. Ephemeral server URLs and snapshot paths are omitted.

## Startup JavaScript and timing

The byte totals cover the entire JavaScript graph loaded for this static editor startup. They exclude HTML, CSS, images, later worker/model requests and the React/site bundles.

| Measurement                                     | Pre-extraction adapter | Generated bundle | Reduction |
| ----------------------------------------------- | ---------------------: | ---------------: | --------: |
| Startup JavaScript requests                     |                    215 |                1 |     99.5% |
| HTTP response bytes, including response headers |                217,173 |           83,380 |     61.6% |
| Gzip JavaScript body bytes                      |                166,199 |           83,141 |     50.0% |
| Decoded JavaScript bytes                        |                462,442 |          240,271 |     48.0% |
| Median editor readiness                         |               275.3 ms |          72.0 ms |     73.8% |
| Median readiness after two animation frames     |               297.1 ms |          86.5 ms |     70.9% |

Request counts and byte totals were identical in every sample of each variant. Transfer bytes come from CDP `Network.loadingFinished.encodedDataLength`; they include HTTP response headers, but exclude request headers, TCP/IP and TLS overhead. Resource Timing compressed and decoded body sizes were checked against the exact served buffers.

The entry file grows because it now contains its dependencies. Comparing only `editor-engine.js` would miss the original adapter's imported modules:

| Entry file only              | Raw bytes | Gzip bytes |
| ---------------------------- | --------: | ---------: |
| Original `editor-engine.js`  |   120,455 |     29,530 |
| Generated `editor-engine.js` |   240,271 |     83,141 |

No outliers were dropped. Every paired sample had lower readiness time with the generated bundle; the distributions still describe one shared host and browser configuration.

| Timing distribution              |  Minimum |       p10 |   Median |       p90 |  Maximum |
| -------------------------------- | -------: | --------: | -------: | --------: | -------: |
| Original: editor ready           | 215.8 ms | 218.78 ms | 275.3 ms | 367.20 ms | 541.7 ms |
| Bundle: editor ready             |  57.2 ms |  57.60 ms |  72.0 ms |  94.82 ms | 113.7 ms |
| Original: two frames after ready | 226.7 ms | 246.66 ms | 297.1 ms | 394.62 ms | 563.7 ms |
| Bundle: two frames after ready   |  67.3 ms |  72.60 ms |  86.5 ms | 122.38 ms | 135.1 ms |

Quantiles use linear interpolation at `(sample count - 1) × percentile`. Percentage reductions compare the per-variant medians.

## Method and environment

The benchmark copies the static shell, styles and runtime helpers into a frozen temporary snapshot. It serves either engine from the same localhost HTTP/1.1 origin, with precomputed gzip level 9 and `Cache-Control: no-store`. Both variants use the final helpers; the original adapter also includes the conditional editable-text cleanup fix that preceded extraction.

One headless Chromium process creates a new context and storage partition for every sample. CDP disables the HTTP cache, service workers are blocked, the viewport is 1280 × 900 at device scale 1, and reduced motion is enabled. Sample order alternates between original/bundle and bundle/original pairs. No project builds or tests ran concurrently during this measurement window; the underlying shared host was not isolated.

Browser-side `performance.now()` measures from navigation start until the final sharing-source and collaboration-editor ports exist, the editor is not busy, the initial 960 × 600 canvas and layer row exist, and canvas layout and styles are ready. A second timestamp follows two `requestAnimationFrame` boundaries. That timestamp is not an operating-system display-present measurement. After recording both timestamps and resource counters, each sample performs a real mouse brush stroke and checks that canvas pixels changed.

| Environment              | Observed value                                                      |
| ------------------------ | ------------------------------------------------------------------- |
| Chromium                 | 134.0.6998.35, headless                                             |
| Playwright               | 1.51.1                                                              |
| Node                     | 24.22.3                                                             |
| Operating system         | Linux x64, kernel 6.18.64                                           |
| Reported CPU             | Intel Xeon Platinum 8573C, 9 logical CPUs / available parallelism 9 |
| OS-reported memory       | 10,451,398,656 bytes; this is not measured feature allocation       |
| Network / CPU throttling | None                                                                |
| Samples                  | 15 per variant; all 30 retained                                     |

This is cold **browser-context** startup, not cold operating-system or browser-process startup. Local HTTP/1.1 response overhead is not representative of HTTP/2 or HTTP/3 CDN delivery. Production compression, network latency, mobile hardware, React hydration, neural inference, long-session editing and memory pressure remain outside this measurement.

## Reproduce

Use the pinned Playwright 1.51.1 / Chromium installation from the browser workflow. Run `pnpm paint:engine` for the source revision being measured, then run the benchmark from the repository root during a quiet local window:

```sh
PAINT_BROWSER_TOOLS=/absolute/path/to/pinned-browser-tools \
PAINT_STARTUP_BASELINE=/absolute/path/to/pre-extraction-editor.js \
PAINT_STARTUP_SAMPLES=15 \
PAINT_STARTUP_OUTPUT=/absolute/path/to/startup-report.json \
node scripts/paint-browser-startup.mjs
```

The baseline file's SHA-256 must be `0601caf6d9e64eb682d3573555aca43c3f8353ff9ef5a3d70dccb162a89211b5`. It can be reconstructed from public ancestor `80b550ee92fd9fda8d584c6548024a4b257d1e0f`, applying the five conditional text-cleanup call-site replacements used before extraction. Fetch that commit first if it is absent from a shallow clone, then supply an output path to this command:

```sh
python3 - /absolute/path/to/pre-extraction-editor.js <<'PY'
import hashlib, subprocess, sys
from pathlib import Path
source = subprocess.check_output([
    'git', 'show',
    '80b550ee92fd9fda8d584c6548024a4b257d1e0f:public/paint/editor-engine.js',
], text=True)
source = source.replace(
    'import { renderTextSurface, editTextLayer }',
    'import { renderTextSurface, editTextLayer, clearEditableText }',
).replace('replaceActive({ text: null })', 'clearEditableText(activeLayer(), replaceActive)')
assert hashlib.sha256(source.encode()).hexdigest() == (
    '0601caf6d9e64eb682d3573555aca43c3f8353ff9ef5a3d70dccb162a89211b5'
)
Path(sys.argv[1]).write_text(source)
PY
```

The measured generated engine's SHA-256 is `8ae9fd2cb071b0d48ba1efaae1f146106c0f6067182b44fa28de4b5749fa6dd9`. The JSON also records every loaded JavaScript file's path and SHA-256. `PAINT_STARTUP_SNAPSHOT` can rerun an existing frozen snapshot; omit it when measuring a new build. The raw runner output includes all per-sample resource records, while the checked-in evidence removes only duplicate inventories and ephemeral paths/URLs.

## Contiguous fill and selection at 8 MP

The bucket, magic wand and local smart-selection fallback use the same flood
fill. Its queue now tracks the ends of connected horizontal runs. A run is
marked before it enters the queue, so later visits skip it while preserving
four-way connectivity, alpha tolerance and any selection restriction.

| Connected fixture on 4,000 × 2,000 canvas | Baseline median / p95 | Updated median / p95 |        Queue bytes |
| ----------------------------------------- | --------------------: | -------------------: | -----------------: |
| One pixel                                 |       0.35 / 15.30 ms |      0.25 / 16.50 ms | 32,000,000 → 4,096 |
| 512 × 384 rectangle                       |      16.10 / 26.60 ms |      8.10 / 17.50 ms | 32,000,000 → 4,096 |
| Whole canvas                              |    553.10 / 795.00 ms |   185.25 / 293.40 ms | 32,000,000 → 4,096 |

The paired Linux measurements used headless Chromium 134.0.6998.35 and
baseline revision `8a2241dfa63a725360b8c6b18139c12d68c2eb47`. Each fixture
was painted onto a real canvas and read once into RGBA. After three warmups
per variant, 20 samples per variant alternated order and timed only the flood
function. The p95 uses nearest rank. Separate passes checked every returned
mask byte and counted bytes requested by `Int32Array` allocations. Both
versions also allocate an 8,000,000-byte output mask. The shared host
introduces timing variation, especially in the one-pixel case. These figures
cover the flood pass and queue storage. End-to-end latency and process or GPU
memory require their own measurements.

The [browser fill regression](../scripts/paint-browser-fill.mjs) opens a full
8 MP project, draws a 500 × 400 rectangle, and runs the real bucket. It
asserts a 16 KiB queue ceiling, exact edited and unaffected pixels, and
undo/redo recovery. The compiled React editor passed with external browser
network access blocked and allocated one 4,096-byte queue for that fill.
