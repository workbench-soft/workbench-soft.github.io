import { PARTS, type Blueprint, type Kind, type Part } from '../src/shared/machine.ts';
import { arrangedParts } from '../src/shared/machine-arrange-geometry.ts';
import { planArrangement } from '../src/shared/machine-arrange-apply.ts';
import { ARRANGE_PARTS, type ArrangeOperation } from '../src/shared/machine-arrange-command.ts';

const kinds = Object.keys(PARTS) as Kind[];
const round = (value: number) => Math.round(value * 1000) / 1000;
function fixture(count: number): Blueprint {
  const parts: Part[] = Array.from({ length: count }, (_, i) => {
    const kind = kinds[i % kinds.length];
    return {
      id: 'bench-part-' + i,
      kind,
      x: 100 + (i % 20) * 100 + (i % 7),
      y: 100 + Math.floor(i / 20) * 80 + (i % 11),
      a: ((i % 8) * Math.PI) / 24,
      ...(kind === 'manualSwitch' ? { switchOn: true } : {}),
      ...(kind === 'adjustableTimer' ? { delayTicks: 120 } : {}),
      ...(kind === 'lightFrictionClutch' ? { clutchTorque: 7.5 } : {}),
    };
  });
  return { parts, links: [] };
}
function measure(run: () => unknown, samples = 300) {
  for (let i = 0; i < 40; i++) run();
  const times = Array.from({ length: samples }, () => {
    const start = performance.now();
    run();
    return performance.now() - start;
  }).toSorted((a, b) => a - b);
  return {
    samples,
    medianMs: round(times[Math.floor(samples / 2)]),
    p95Ms: round(times[Math.floor(samples * 0.95)]),
    maxMs: round(times.at(-1)!),
  };
}
const operations: ArrangeOperation[] = [
  { t: 'align', axis: 'x', anchor: 'start' },
  { t: 'distribute', axis: 'y' },
  { t: 'rotate', angle: Math.PI / 12 },
];
/** Parts on a grid collapse when aligned: that plan is refused, after the same amount of work. */
const results = [100, 240].flatMap((count) => {
  const design = fixture(count);
  return operations.map((operation) => {
    const command = { t: ARRANGE_PARTS, bases: design.parts, operation };
    const plan = planArrangement(design, -1, command);
    if (!plan.design && !plan.blocker) throw Error('Benchmark fixture was not admitted');
    return {
      count,
      kinds: new Set(design.parts.map((part) => part.kind)).size,
      operation: operation.t,
      admitted: !!plan.design,
      geometry: measure(() => arrangedParts(design.parts, operation)),
      admission: measure(() => planArrangement(design, -1, command)),
    };
  });
});
console.log(
  JSON.stringify(
    {
      check: 'kinetic-arrange-geometry',
      runtime: process.version,
      boundary:
        'Warm Node CPU timings; excludes storage, transport, browser painting and physical-device input latency.',
      results,
    },
    null,
    2,
  ),
);
