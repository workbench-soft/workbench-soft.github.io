# Paint model and runtime cache integrity

This P09.2 slice extends the existing model store without changing model versions,
cache names, model keys, local disk endpoints or the editor command API.

## Trusted runtime manifest

`public/paint/modules/model-config.js` pins the exact decoded byte length and
SHA-256 of each ONNX Runtime Web 1.22.0 file. Downloaded and cached bytes must both
match that manifest before they can reach the inference worker. A cached
`X-Paint-SHA256` header is informational and cannot authenticate different bytes.
Valid older entries remain usable offline, including entries without that header.

| Runtime file                       |    Bytes | SHA-256                                                            |
| ---------------------------------- | -------: | ------------------------------------------------------------------ |
| `ort.webgpu.min.mjs`               |   357582 | `e131e81c9324807e1e6f9103e8f8e936112827dcc9993cde9407a333b1f07ae0` |
| `ort-wasm-simd-threaded.jsep.mjs`  |    44677 | `1cbcba8f2c769c1eecbab66a1b1e55ef11704515bf4306373e3db3c37cf6dcd8` |
| `ort-wasm-simd-threaded.jsep.wasm` | 21872216 | `b45970d0632383a057c27ca5b660b216f8e00c17cf8db9f6207b5e4abc839368` |

On 2026-12-04, these bytes were compared with the package members in the
[npm tarball](https://registry.npmjs.org/onnxruntime-web/-/onnxruntime-web-1.22.0.tgz)
after verifying its SHA-512 against the
[version metadata](https://registry.npmjs.org/onnxruntime-web/1.22.0).
All three configured [CDN files](https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/)
matched the corresponding package members byte for byte. The package is MIT licensed.

The verified tarball integrity is
`sha512-Ud/+EBo6mhuaQWt/OjaOk0iNWjXqJoeeMFr6xQEERZdIZH2OWpGzuujz7lfuOBjUa6TEE/sc4nb7Da5dNL34fg==`.
When intentionally upgrading the runtime, repeat the package-integrity check,
compare every served file, and update the manifest, versioned keys and URL together.
Do not replace the manifest with a checksum computed from an unverified download.

## Download, cancellation and storage behavior

- A shared bounded reader handles network, CacheStorage and local disk responses.
  Runtime files have individual byte limits; model weights retain the existing
  80 MiB ceiling and their pinned model hash.
- Runtime progress uses pinned decoded byte counts. Generic compressed responses
  use an unknown total; received bytes never exceed a smaller positive total.
- HTTP failures, size overflow, interrupted streams and cancellation release the
  reader and initiate response cancellation. Cleanup never waits for an unread
  sibling of a cloned response before reporting the original failure.
- Cancellation is checked around asynchronous reads, hashing, migration and writes.
  A cache hit cannot return a successful result after cancellation. CacheStorage
  writes already in progress cannot be aborted; completed verified entries are
  retained for a later retry, while the cancelled operation reports cancellation.
- Corrupt or unreadable cache entries are removed individually. Failed integrity
  checks never persist the downloaded replacement. Retry reuses verified siblings.
- Quota failures give a storage-specific error and preserve unrelated cached data.
  Browser-only model preparation fails before downloading if CacheStorage is
  unavailable. Explicit model downloads also require runtime persistence, so they
  cannot announce a saved runtime when storage is unavailable. Inference retains
  the existing verified, in-memory runtime fallback.
- Valid local disk hits avoid opening browser storage. Disk discovery validates
  versioned metadata and finite nonnegative sizes before using the local endpoint.
- Browser-to-disk migration removes the browser copy only after the disk write
  succeeds. A failed or cancelled disk write retains the browser copy; cancellation
  after that write may leave only the durable disk copy if cache deletion has begun.

## Acceptance evidence and limits

The cache modules share explicit TypeScript contracts and pass a dedicated
`strict`/`checkJs` check as part of `pnpm check`. New source, test, fixture and
benchmark files stay within 100 lines, with tests divided by responsibility.
See [measured performance and source cost](paint-model-cache-performance.md) for
the reproducible real-artifact benchmark and its limits.

Local validation on the implementation branch: Node 24.22.3, pinned pnpm 12.16.1
with a frozen lockfile, 2,039 tests across 250 files (91 model-cache/transport
tests), lint and formatting, and Astro diagnostics with zero errors, warnings
or hints. Full-site and Paint-only production builds passed. Browser CI and
release evidence are recorded separately in the implementing PR.

A real browser run of the compiled Paint build downloaded the General v3 model
and all runtime assets, showed saved/ready state after reload, and cancelled a
second model download while preserving the first model and runtime. Cached assets
then completed a 32 × 32 to 128 × 128 neural upscale. Keyboard checks verified
dialog focus wrapping, visible focus and Escape returning focus to the launcher;
the dialog, progress bars and status updates expose accessible names/live regions.
This is a small inference smoke check, not image-quality or device acceptance.

Direct behavioral tests cover real Web Crypto hashing, hostile self-checksummed
cache entries, missing legacy headers, offline reopen, interruption and quota
retry, streamed/bodyless size limits, stalled and cloned-stream cancellation,
disk migration and cancellation races. The browser regression uses real
CacheStorage and Web Crypto with a small fixture manifest, reloads the page with
network disabled at the model transport, repairs one damaged entry, and checks
that cancellation and invalid downloads preserve other entries. It runs from the
existing browser suite for standalone, published React and offline React builds.

A separate smoke check exercised the default production manifest with all three
actual package files (22,274,475 bytes), then reopened the store with fetching
disabled. All files were reused with no additional requests. This verifies
artifact compatibility and caching, not neural inference quality or browser GPU
support. P09 remains partial: real image-quality/large-image inference, device and
memory-exhaustion acceptance, and automatic storage eviction policy remain separate.
