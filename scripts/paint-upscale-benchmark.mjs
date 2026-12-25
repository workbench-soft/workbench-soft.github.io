import { readFile, writeFile } from 'node:fs/promises';
import { cpus, platform, arch } from 'node:os';
import { upscaleTiles } from '../public/paint/modules/upscale-tiles.js';
import { UPSCALE_TILE_WORKING_SET_BYTES } from '../public/paint/modules/upscale-tile-plan.js';
import { loadUpscaleBaseline, repositoryRevision } from './paint-upscale-benchmark-baseline.mjs';
import { benchmarkCases } from './paint-upscale-benchmark-fixture.mjs';
import { benchmarkCase, sha256 } from './paint-upscale-benchmark-run.mjs';

const samples = Number(process.env.PAINT_UPSCALE_SAMPLES || 3);
if (!Number.isInteger(samples) || samples < 3 || samples > 5) throw new Error('Use 3–5 benchmark samples.');
const baseline = await loadUpscaleBaseline(process.env.PAINT_UPSCALE_BASELINE || '4d14b7e');
try {
  const cases = [];
  for (const options of benchmarkCases)
    cases.push(await benchmarkCase(baseline.upscaleTiles, upscaleTiles, options, samples));
  const sourceHashes = {};
  for (const name of [
    'upscale-tiles',
    'upscale-attempts',
    'upscale-tile-plan',
    'upscale-tile-input',
    'upscale-tile-alpha',
    'upscale-tile-output',
    'upscale-plan',
    'upscale-alpha',
  ]) {
    const path = 'public/paint/modules/' + name + '.js';
    sourceHashes[path] = sha256(await readFile(new URL('../' + path, import.meta.url)));
  }
  const evidence = {
    schemaVersion: 1,
    measuredAt: new Date().toISOString(),
    baselineRevision: baseline.revision,
    candidateBaseRevision: repositoryRevision(),
    candidateRuntimeHashes: sourceHashes,
    command: 'node --expose-gc scripts/paint-upscale-benchmark.mjs',
    environment: {
      node: process.version,
      platform: platform(),
      architecture: arch(),
      cpu: cpus()[0]?.model,
      logicalCpus: cpus().length,
      explicitGcBetweenSamples: typeof global.gc === 'function',
    },
    methodology:
      samples +
      ' alternating baseline/candidate samples after two full-case warmups per variant. Timings include deterministic nearest4x Float32 inference and tile processing; exclude fixture generation, input cloning, GC, and hashing.',
    limits:
      'Deterministic raster/resource evidence only; no neural quality, inference latency, process RSS, backend allocation, GPU, or VRAM claims. The 32 MiB cap covers reusable RGB input and one native4x RGB output tensor, excluding model/runtime, source/alpha preparation and final RGBA raster.',
    samplesPerVariant: samples,
    tileWorkingSetLimitBytes: UPSCALE_TILE_WORKING_SET_BYTES,
    cases,
  };
  const output = new URL('../docs/evidence/paint-upscale-resources.json', import.meta.url);
  await writeFile(output, JSON.stringify(evidence, null, 2) + '\n');
  console.log('Saved docs/evidence/paint-upscale-resources.json');
  for (const item of cases)
    console.log(
      item.name +
        ': ' +
        item.baseline.medianMs +
        ' → ' +
        item.candidate.medianMs +
        ' ms; input allocation bytes −' +
        item.inputAllocationBytesReductionPercent +
        '%',
    );
} finally {
  await baseline.dispose();
}
