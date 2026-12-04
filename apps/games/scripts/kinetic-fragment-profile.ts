import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import type { Blueprint } from '../src/shared/machine.ts';
import { applyInsertFragment } from '../src/shared/machine-fragment-apply.ts';
import { extractFragment, parseFragment, remapFragment, serializeFragment } from '../src/shared/machine-fragment.ts';

const id = (value: number, family = 'a') => `${family.repeat(8)}-aaaa-4aaa-aaaa-${String(value).padStart(12, '0')}`;
const ms = (value: number) => Number(value.toFixed(4));
function chain(count: number): Blueprint {
  const parts = Array.from({ length: count }, (_, i) => ({
    id: id(i),
    kind: 'ball' as const,
    x: (i % 20) * 32,
    y: Math.floor(i / 20) * 32,
    a: 0,
  }));
  const links = parts.slice(1).map((part, i) => ({
    id: id(i, 'c'),
    from: parts[i].id,
    to: part.id,
    length: 32,
  }));
  return { parts, links };
}

function measure(action: () => void) {
  for (let i = 0; i < 30; i++) action();
  const samples = Array.from({ length: 200 }, () => {
    const start = performance.now();
    action();
    return performance.now() - start;
  }).toSorted((a, b) => a - b);
  return { p50Ms: ms(samples[100]), p95Ms: ms(samples[190]), maxMs: ms(samples[199]) };
}

const scenes = [30, 100, 240].map((count) => {
  const design = chain(count),
    ids = design.parts.map((part) => part.id);
  const extracted = extractFragment(design, ids)!;
  const text = serializeFragment(extracted.fragment)!;
  let sequence = 0;
  const copy = () => {
    sequence = 0;
    return remapFragment(extracted.fragment, 24, 24, () => id(sequence++, 'b'))!;
  };
  const insertion = { t: 'insert-fragment', fragment: copy() };
  assert.ok(applyInsertFragment({ parts: [], links: [] }, -1, insertion));
  return {
    parts: count,
    links: design.links.length,
    clipboardBytes: Buffer.byteLength(text),
    extract: measure(() => {
      assert.ok(extractFragment(design, ids));
    }),
    parse: measure(() => {
      assert.ok(parseFragment(text));
    }),
    remap: measure(() => {
      assert.ok(copy());
    }),
    admit: measure(() => {
      assert.ok(applyInsertFragment({ parts: [], links: [] }, -1, insertion));
    }),
  };
});
console.log(JSON.stringify({ runtime: process.version, samples: 200, warmup: 30, scenes }, null, 2));
