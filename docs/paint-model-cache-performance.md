# Paint model cache performance evidence

Measured on 2026-12-04 with Node 24.22.3, Linux x64 and an AMD EPYC 9V45.
The benchmark uses the production manifest, all three verified ONNX runtime
artifacts (22,274,475 bytes), Web Crypto and Streams. An in-memory cache fixture
and local-artifact fetch adapter replace browser storage and HTTP. Five sequential
rounds load a cold cache, create a new store with fetching disabled, and load it again.
The final run began after the local test and build commands had finished. The shared
host and garbage collector were not isolated, so scheduling variability remains.

| Measurement                                |    Median |    Maximum |
| ------------------------------------------ | --------: | ---------: |
| Cold load from local artifact bytes        | 44.039 ms | 532.176 ms |
| SHA-256 work within cold load              | 29.012 ms | 300.675 ms |
| Warm in-memory cache load                  | 22.327 ms |  50.972 ms |
| SHA-256 work within warm load              | 16.632 ms |  29.788 ms |
| Cancellation of an actively stalled stream |  0.353 ms |   5.350 ms |

Every cold round made exactly three calls to the artifact fetch adapter. Every
warm round made zero calls, while still verifying all three hashes; the adapter
would throw if a warm load tried to fetch. All five cancelled streams were
cancelled once and released their reader locks. A valid local disk model now
returns before opening browser CacheStorage; the regression test verifies zero
browser-cache operations on that path.

## Source cost

The transitive static module graph rooted at `model-store.js`, compared with
baseline `098c0fd`, changes as follows. Gzip sizes compress each source module
independently, matching the separately served source layout.

| Measure    | Baseline | This slice | Change |
| ---------- | -------: | ---------: | -----: |
| Modules    |        5 |          8 |     +3 |
| Raw bytes  |     9084 |      14317 |  +5233 |
| Gzip bytes |     3807 |       5738 |  +1931 |

The additional modules separate bounded response reading, cache verification and
validated disk discovery. No library dependency, React state, render subscription,
model request or repeated warm download is added. Integrity checks remain enabled
for cache hits. This is the cost of the cache module graph, not the full editor
bundle or a measurement of actual compressed HTTP traffic.

## Reproduce and interpret

Extract the three runtime files from the integrity-verified package described in
[model cache integrity](paint-model-cache.md), then run:

```sh
node scripts/paint-model-cache-benchmark.mjs /absolute/path/to/runtime-files 098c0fd
```

The script checks the shipped hashes and byte lengths, rejects any warm fetch,
measures cancellation and emits JSON with environment, individual rounds, source
sizes and process memory observations. It needs no new dependency or checked-in
binary fixture. It works from another working directory as well.

These timings exclude file loading, HTTP latency, persistent browser-disk latency,
neural inference and GPU work. Five rounds describe this host, not a cross-device
performance budget. Process RSS rose from 84,586,496 to a maximum of 351,965,184
bytes across repeated rounds; that includes Node, preloaded artifacts, fixture
copies and garbage collection. It does not establish isolated feature allocation
or browser memory use. Physical-device and large-image inference budgets remain
separate P09/P20 acceptance work.
