import assert from 'node:assert/strict';
import { PARTS, type Blueprint, type Part } from '../src/shared/machine.ts';
import type { ArrangeOperation } from '../src/shared/machine-arrange-command.ts';

const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-7, `${a} is close to ${b}`);
const stable = ({ x: _x, y: _y, a: _a, ...part }: Part) => part;
const mean = (parts: Part[], axis: 'x' | 'y') => parts.reduce((sum, part) => sum + part[axis], 0) / parts.length;
function edge(part: Part, axis: 'x' | 'y', side: -1 | 1) {
  const spec = PARTS[part.kind],
    c = Math.abs(Math.cos(part.a)),
    s = Math.abs(Math.sin(part.a));
  const radius = spec.round ? spec.w / 2 : (axis === 'x' ? spec.w * c + spec.h * s : spec.w * s + spec.h * c) / 2;
  return part[axis] + side * radius;
}

// Check geometry independently; the protocol observer compares authoritative snapshots exactly.
export function assertArrangement(before: Blueprint, after: Blueprint, ids: string[], operation: ArrangeOperation) {
  assert.deepEqual(
    after.links,
    before.links,
    'Internal and external link IDs, direction, ports and rest lengths survive',
  );
  assert.deepEqual(
    after.parts.map((part) => part.id),
    before.parts.map((part) => part.id),
    'Source order survives',
  );
  const old = before.parts.filter((part) => ids.includes(part.id));
  const next = after.parts.filter((part) => ids.includes(part.id));
  assert.deepEqual(next.map(stable), old.map(stable), 'Every selected physical setting survives');
  assert.deepEqual(
    after.parts.filter((part) => !ids.includes(part.id)),
    before.parts.filter((part) => !ids.includes(part.id)),
  );
  if (operation.t === 'rotate') {
    const cx = mean(old, 'x'),
      cy = mean(old, 'y'),
      c = Math.cos(operation.angle),
      s = Math.sin(operation.angle);
    for (const axis of ['x', 'y'] as const) near(mean(next, axis), mean(old, axis));
    for (let i = 0; i < old.length; i++) {
      near(next[i].x, cx + (old[i].x - cx) * c - (old[i].y - cy) * s);
      near(next[i].y, cy + (old[i].x - cx) * s + (old[i].y - cy) * c);
      near(Math.sin(next[i].a - old[i].a), Math.sin(operation.angle));
      near(Math.cos(next[i].a - old[i].a), Math.cos(operation.angle));
      for (let j = i + 1; j < old.length; j++)
        near(
          Math.hypot(next[i].x - next[j].x, next[i].y - next[j].y),
          Math.hypot(old[i].x - old[j].x, old[i].y - old[j].y),
        );
    }
    return;
  }
  const axis = operation.axis,
    other = axis === 'x' ? 'y' : 'x';
  for (const [i, part] of next.entries()) {
    assert.equal(part[other], old[i][other]);
    assert.equal(part.a, old[i].a);
  }
  if (operation.t === 'distribute') {
    const positions = next.map((part) => part[axis]).toSorted((a, b) => a - b);
    assert.equal(positions[0], Math.min(...old.map((part) => part[axis])));
    assert.equal(positions.at(-1), Math.max(...old.map((part) => part[axis])));
    for (let i = 2; i < positions.length; i++) near(positions[i] - positions[i - 1], positions[1] - positions[0]);
  } else {
    const low = Math.min(...old.map((part) => edge(part, axis, -1)));
    const high = Math.max(...old.map((part) => edge(part, axis, 1)));
    const target = operation.anchor === 'start' ? low : operation.anchor === 'end' ? high : (low + high) / 2;
    for (const part of next)
      near(
        operation.anchor === 'center' ? part[axis] : edge(part, axis, operation.anchor === 'start' ? -1 : 1),
        target,
      );
  }
}
