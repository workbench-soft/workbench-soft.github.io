// W16 S3D06 budget: server CPU per tick, frame traffic for 12 clients and the app Worker size with Rapier.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { advanceRun, createRun } from '../src/shared/machine-run-lifecycle.ts';
import type { Blueprint } from '../src/shared/machine.ts';
import { loadRapier } from '../src/shared/spatial/rapier-load.ts';
import { chooseCompatRapier } from '../src/shared/spatial/rapier-compat.ts';
import { crowd } from '../src/shared/spatial/spatial-crowd.ts';
import { frameBytes } from '../worker/machine-frame-measure.ts';

const TICKS = 1200;
const median = (values: number[]) => values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)]!;

// Median and 99th percentile CPU ms of one 1/60 s tick over 20 s of a run, after the world is built.
function tickCost(design: Blueprint) {
  const live = createRun(design);
  advanceRun(live, design, -1);
  const costs: number[] = [];
  for (let i = 0; i < TICKS; i++) {
    const start = performance.now();
    advanceRun(live, design, -1);
    costs.push(performance.now() - start);
  }
  const sorted = costs.toSorted((a, b) => a - b);
  return { median: +median(costs).toFixed(3), p99: +sorted[Math.floor(TICKS * 0.99)]!.toFixed(3) };
}

function workerGzip(): string {
  const out = mkdtempSync(join(tmpdir(), 'kinetic-worker-'));
  const run = spawnSync('pnpm', ['exec', 'wrangler', 'deploy', '--dry-run', '--outdir', out], {
    encoding: 'utf8',
    shell: process.platform === 'win32',
  });
  rmSync(out, { recursive: true, force: true });
  return /Total Upload: ([^\n]+)/.exec(run.stdout + run.stderr)?.[1] ?? `wrangler failed: ${run.stderr.slice(-400)}`;
}

chooseCompatRapier();
await loadRapier();
for (const movers of [20, 60, 120])
  console.log(
    `tick ms, ${movers} movers: planar`,
    tickCost(crowd(movers)),
    'spatial',
    tickCost(crowd(movers, 'spatial')),
  );
const planar = frameBytes(crowd(60), 4);
const spatial = frameBytes(crowd(60, 'spatial'), 4);
console.log('frame bytes, 60 movers: planar', planar, 'spatial', spatial);
console.log(`12 clients at 15 Hz: planar ${planar.mean * 180} B/s, spatial ${spatial.mean * 180} B/s`);
console.log('app Worker dry run:', workerGzip());
