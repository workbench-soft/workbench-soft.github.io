import assert from 'node:assert/strict';
import { buildReplayIndex, REPLAY_INDEX_BYTES } from '../src/shared/machine-replay-index.ts';
import { inspectPart } from '../src/shared/machine-inspection.ts';
import { replayRun } from '../src/shared/machine-replay.ts';
import { replayFramePair } from '../src/shared/machine-replay-seek.ts';
import { replayProfileDocument } from './kinetic-replay-profile-fixture.ts';

const rounded = (n: number) => Number(n.toFixed(4));
const measure = (samples: number[]) => {
  const sorted = samples.toSorted((a, b) => a - b);
  return {
    samples: sorted.length,
    medianMs: rounded(sorted[Math.floor(sorted.length / 2)]),
    ...(sorted.length >= 20 ? { p95Ms: rounded(sorted[Math.ceil(sorted.length * 0.95) - 1]) } : {}),
    maximumMs: rounded(sorted.at(-1)!),
  };
};
const results = [];
for (const count of [100, 240]) {
  const document = await replayProfileDocument(count),
    design = document.blueprint.design;
  for (let i = 0; i < 3; i++) await buildReplayIndex(document);
  const builds: number[] = [];
  let index = await buildReplayIndex(document);
  for (let i = 0; i < 20; i++) {
    const start = performance.now();
    index = await buildReplayIndex(document);
    builds.push(performance.now() - start);
  }
  const live = replayRun(design, -1, 120),
    inspections: number[] = [];
  for (let i = 0; i < 1000; i++) inspectPart(live, live[i % count].id);
  for (let i = 0; i < 300; i++) {
    const start = performance.now();
    for (let j = 0; j < 64; j++) inspectPart(live, live[j % count].id);
    inspections.push(performance.now() - start);
  }
  const long = await replayProfileDocument(count, 7200),
    longBuilds: number[] = [];
  for (let i = 0; i < 3; i++) {
    const start = performance.now();
    index = await buildReplayIndex(long);
    longBuilds.push(performance.now() - start);
  }
  const bytes = index.ticks.byteLength + index.poses.byteLength + index.signals.byteLength;
  assert.ok(bytes <= REPLAY_INDEX_BYTES);
  assert.equal(index.ticks[index.frames - 1], 7200);
  const seeks = Array.from({ length: 300 }, (_, i) => {
    const start = performance.now();
    for (let j = 0; j < 1000; j++) replayFramePair(index, (i * 127 + j * 31) % 7201);
    return performance.now() - start;
  });
  let cancelled = false,
    requested = 0;
  const started = performance.now();
  await assert.rejects(
    buildReplayIndex(long, {
      cancelled: () => cancelled,
      yield: async () => {
        requested = performance.now();
        cancelled = true;
      },
    }),
    /cancelled/,
  );
  results.push({
    count,
    kinds: new Set(design.parts.map((part) => part.kind)).size,
    warmup: 3,
    shortTicks: 120,
    build: measure(builds),
    inspect64: measure(inspections),
    maximumRun: {
      ticks: 7200,
      frames: index.frames,
      indexBytes: bytes,
      build: measure(longBuilds),
      binarySeek1000: measure(seeks),
      firstYieldMs: rounded(requested - started),
      cancelAfterYieldMs: rounded(performance.now() - requested),
    },
  });
}
console.log(
  JSON.stringify(
    {
      runtime: process.version,
      platform: process.platform,
      architecture: process.arch,
      boundary: 'Warm Node CPU; no storage, transport, browser, GPU or physical-device timing.',
      results,
    },
    null,
    2,
  ),
);
