import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import { gzipSync } from 'node:zlib';
import { syncTemporaryToolTransition } from '../src/paint/engine/temporary-tool.ts';

const source = process.argv[2] ?? '4d14b7e3b2ffe35b7d723935c1f47510c90267f3';
const original = execFileSync('git', ['show', source + ':public/paint/editor-engine.js']);
const bundle = readFileSync('public/paint/editor-engine.js');
const state = {
  tool: 'brush',
  lastNonMoveTool: 'brush',
  returnTool: null,
  altHeld: false,
  gesture: false,
  touches: false,
};
let choices = 0;
const ports = {
  read: () => state,
  choose(tool) {
    choices++;
    state.tool = tool;
    return true;
  },
  setReturnTool(tool) {
    state.returnTool = tool;
  },
};
const iterations = 100_000;
function run(changing) {
  return Array.from({ length: 15 }, () => {
    const start = performance.now();
    for (let i = 0; i < iterations; i++) {
      state.altHeld = changing && i % 2 === 0;
      syncTemporaryToolTransition(ports);
    }
    return ((performance.now() - start) / iterations) * 1000;
  });
}
function summarize(samples) {
  const sorted = [...samples].sort((a, b) => a - b);
  return { median_microseconds: sorted[7], p95_microseconds: sorted[14], samples_microseconds: samples };
}
run(false);
const idle = run(false),
  idleChoices = choices;
run(true);
choices = 0;
const transitions = run(true);
console.log(
  JSON.stringify(
    {
      runtime: process.version,
      baseline: { source, raw: original.length, gzip: gzipSync(original).length },
      bundle: {
        raw: bundle.length,
        gzip: gzipSync(bundle).length,
        delta_raw: bundle.length - original.length,
        delta_gzip: gzipSync(bundle).length - gzipSync(original).length,
      },
      iterations_per_sample: iterations,
      idle: { ...summarize(idle), choose_calls: idleChoices },
      transitions: { ...summarize(transitions), choose_calls: choices },
      limits: 'Pure controller CPU microbenchmark; excludes DOM, canvas, GPU and physical-device latency.',
    },
    null,
    2,
  ),
);
