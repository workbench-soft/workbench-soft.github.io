# Neural upscale resource handling

This implementation covers a bounded P04.3/P09.3/P20.2 slice of the [Paint delivery specification](paint-delivery-spec.md): validated neural worker messages, reusable tile processing, and owned runtime resources. It retains the existing editor, model catalogue, fallback order, and local/public execution path.

## Admission and ownership

| Boundary       | Contract                                                                                                                                                                                                     |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Worker request | Validate source dimensions, 2×/4× scale, exact RGBA data, tile geometry and required runtime assets before loading a runtime or creating a session.                                                          |
| Tile memory    | Reusable Float32 RGB input plus one native 4× RGB prediction must fit **32 MiB**. The allocation uses the largest actual padded tile, including uneven final rows and columns.                               |
| Prediction     | Require the exact native tensor shape, Float32 data length and finite values throughout, including cropped padding. Invalid predictions fail the attempt and use the existing smaller-GPU-tile/CPU fallback. |
| Worker reply   | Require exactly the requested output dimensions and RGBA byte count in an ordinary ArrayBuffer. Reject malformed progress, errors and results before ImageData or result Canvas allocation.                  |
| Completion     | Settle once, detach worker callbacks, dispose all input/output tensors, await session release and revoke runtime asset URLs before transferring the final result.                                            |
| Cancellation   | The existing job owner terminates its Worker. A cancelled or replaced job cannot publish a late result; a terminated worker is not expected to finish JavaScript cleanup.                                    |

The 32 MiB tile limit excludes model weights, runtime/backend allocations, source pixels, transparency preparation and the final output image. The existing export ceiling remains 24,000,000 pixels and 8192 pixels per side; application to the editor still uses its separate document limit. This is a deterministic processing budget, not a claim about process RSS or GPU memory.

Every output tensor is released once, including auxiliary outputs and aliases. A runtime cleanup exception cannot prevent attempts to release the other resources or replace the original inference error. Worker termination remains the final owner when a backend cannot release itself. Successful publication waits for asynchronous session cleanup, preventing the previous race with parent-side termination.

The worker entrypoint and its runtime modules are bundled into one generated application asset by `paint:engine`. Source decomposition therefore adds no application-module request chain. Model and inference runtime assets keep their existing integrity-checked, lazy cache path. A bundle parity and import-graph test verifies the shipped worker matches its typed source.

Application worker delivery changes from five requests / 7,106 source bytes to one request / 6,509 bytes; summed gzip size changes from 3,151 to 2,940 bytes. Against the integrated `4058a301` baseline, the main editor bundle adds 412 gzip bytes for its validated reply boundary (84,367 to 84,779 bytes). The raw editor bundle changes from 244,226 to 245,496 bytes. No dependencies are added.

## Verification

The [verification record](evidence/paint-upscale-validation.json) preserves the initial local checks and identifies the integrated source, hosted checks, deployed revision and production results for [#837](https://github.com/workbench-soft/workbench-soft.github.io/pull/837). Integration onto `4058a301` passes all 2,435 tests across 365 files, strict TypeScript, lint, formatting, and both production and Paint-only builds. Astro reports one existing `BeforeUnloadEvent.returnValue` deprecation hint and zero errors or warnings. All 66 changed code files remain within the 100-physical-line limit.

The exact PR source passed Pages checks/build, the complete standalone, published React and disconnected compiled React browser suites, and Paint service check/browser gates. [Pages](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47431767833) and the [Paint service](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47431767769) deployed [9a8b0da](https://github.com/workbench-soft/workbench-soft.github.io/commit/9a8b0da321aa4ea3da0e5bb44854d6018d501cfc) successfully; the service health response identified that release. The production check first opened the untouched published editor and verified its loaded engine, then exercised the published shell and actual shipped upscale worker with canonical editor source rebuilt using integrity-pinned deterministic inference assets. All six resource-flow accessibility states passed, the resource scenarios produced no uncaught page errors, and published asset hashes matched the release before and after the run.

Direct tests cover request admission before runtime creation, exact worker-reply validation, queued terminal callbacks, retry, cancellation, edge-tile buffer identity, shape/type/length/numerical failures, transparent output, both scales, resource aliasing and cleanup order. Generated-runtime parity tests keep the standalone editor synchronized with canonical TypeScript. A permanent 100-physical-line gate covers these source, test, fixture and browser modules, and the strict editor TypeScript project includes the worker processing modules.

`scripts/paint-browser-upscale-resources.mjs` exercises the actual editor controls, shipped worker, transport, tiling and cleanup with integrity-pinned deterministic inference assets. It checks failure/retry, malformed output, delayed session release, keyboard cancellation, worker termination, restart, unchanged artwork/history and an oversized worker reply. Each relevant dialog state receives the existing accessibility audit. The ordinary browser workflow invokes it in standalone, published React and disconnected compiled React modes.

These fixtures establish resource and integration behavior. They do not establish neural-model quality, physical-device behavior, real GPU/VRAM exhaustion or manual assistive-technology acceptance; those remain in the wider P09/P19/P21/P22 workstreams.

## Reproducible measurements

Run `node --expose-gc scripts/paint-upscale-benchmark.mjs`. The harness compares baseline revision `4d14b7e3b2ffe35b7d723935c1f47510c90267f3` with the current generated tile modules using full-case warmups, alternating samples, exact output hashes and observed input-buffer identities. It includes opaque, transparent uneven-edge and maximum 24-megapixel export cases. The [machine-readable evidence](evidence/paint-upscale-resources.json) records source hashes, environment, every timing sample, allocation counts and scope limitations.

Timing includes deterministic nearest-neighbor Float32 inference plus tile processing. It excludes fixture creation, source cloning, explicit inter-sample garbage collection and output hashing. Allocation counts and pixel equality are regression assertions; timings are measured observations rather than a hardware-independent speed guarantee.

| Fixture                     | Input buffers, before → after | Cumulative input bytes, before → after |
| --------------------------- | ----------------------------- | -------------------------------------- |
| 768 × 512, opaque, 2×       | 12 → 1                        | 6,653,952 → 691,200                    |
| 513 × 385, transparency, 4× | 9 → 1                         | 3,347,064 → 624,960                    |
| 1,000 × 1,500, 4× to 24 MP  | 48 → 1                        | 27,319,680 → 691,200                   |

All output hashes match the previous implementation exactly. The 24 MP fixture reduces cumulative input allocation by 97.470%; its measured processing median changed from 817.347 ms to 659.231 ms (19.345% lower). The smaller opaque case still showed substantial sample drift despite warmup, so its timing is not used as a stable speed claim. The largest observed input-plus-prediction working set was 11,750,400 bytes; the final 96,000,000-byte output remains separate.
