// @ts-check
import assert from 'node:assert/strict';
import { cpus } from 'node:os';
import { createModelStore } from '../public/paint/modules/model-store.js';
import { runtimeIntegrity } from '../public/paint/modules/model-config.js';
import {
  createBenchmarkPlatform,
  loadRuntimeArtifacts,
  measureCancellation,
} from './paint-model-cache-benchmark-platform.mjs';
import { measureModuleSizes } from './paint-model-cache-benchmark-sizes.mjs';

const directory = process.argv[2] ?? process.env.PAINT_MODEL_ARTIFACT_DIR;
if (!directory)
  throw new Error('Usage: node scripts/paint-model-cache-benchmark.mjs <verified-artifact-directory> [baseline-ref]');
const baseline = process.argv[3] ?? '098c0fd';
const rounds = 5;
const artifacts = await loadRuntimeArtifacts(directory);
const totalBytes = [...artifacts.values()].reduce((sum, bytes) => sum + bytes.byteLength, 0);
const memoryBefore = process.memoryUsage();

/** @param {ReturnType<typeof createBenchmarkPlatform>} fixture */
async function measureLoad(fixture) {
  fixture.reset();
  const started = performance.now();
  const loaded = await createModelStore(fixture.platform).getRuntimeFiles();
  const elapsedMs = performance.now() - started;
  for (const [file, expected] of Object.entries(runtimeIntegrity))
    assert.equal(loaded[file].byteLength, expected.bytes);
  assert.equal(fixture.metrics.hashes, artifacts.size);
  return { elapsedMs, ...fixture.metrics };
}

/** @param {number[]} samples */
function summarize(samples) {
  const sorted = [...samples].sort((a, b) => a - b);
  const round = (/** @type {number} */ value) => Number(value.toFixed(3));
  return { median: round(sorted[Math.floor(sorted.length / 2)]), max: round(Math.max(...sorted)) };
}

const cold = [];
const warm = [];
const cancellationMs = [];
for (let index = 0; index < rounds; index++) {
  const fixture = createBenchmarkPlatform(artifacts);
  const downloaded = await measureLoad(fixture);
  assert.equal(downloaded.requests, artifacts.size);
  assert.equal(downloaded.bytes, totalBytes);
  cold.push(downloaded);
  fixture.state.offline = true;
  const cached = await measureLoad(fixture);
  assert.equal(cached.requests, 0);
  assert.equal(cached.bytes, 0);
  warm.push(cached);
  fixture.clear();
  cancellationMs.push(await measureCancellation());
}

console.log(
  JSON.stringify(
    {
      environment: {
        node: process.version,
        platform: process.platform,
        architecture: process.arch,
        cpu: cpus()[0]?.model,
      },
      rounds,
      artifacts: artifacts.size,
      artifactBytes: totalBytes,
      coldLocalArtifacts: {
        loadMs: summarize(cold.map((row) => row.elapsedMs)),
        hashMs: summarize(cold.map((row) => row.hashMs)),
        rounds: cold,
      },
      warmMemoryCache: {
        loadMs: summarize(warm.map((row) => row.elapsedMs)),
        hashMs: summarize(warm.map((row) => row.hashMs)),
        rounds: warm,
      },
      stalledStreamCancellationMs: { ...summarize(cancellationMs), rounds: cancellationMs },
      memory: {
        before: memoryBefore,
        after: process.memoryUsage(),
        processMaxRssBytes: process.resourceUsage().maxRSS * 1024,
      },
      modules: await measureModuleSizes(baseline),
      limits: [
        'Real production manifest, runtime bytes, Web Crypto and Streams; fixtures replace network and persistent CacheStorage.',
        'Timings exclude artifact file reads, HTTP latency, browser disk storage, neural inference and GPU execution.',
        'Memory includes Node, preloaded artifacts, cached copies and garbage collection; snapshots are not feature peak allocation.',
        'Five sequential rounds are descriptive evidence, not a cross-device performance budget.',
      ],
    },
    null,
    2,
  ),
);
