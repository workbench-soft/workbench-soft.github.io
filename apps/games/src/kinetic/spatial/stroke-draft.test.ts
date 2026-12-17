import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import type { V3 } from '../../shared/machine-tunnel-frame.ts';
import { STROKE_MAX_NODES } from '../../shared/spatial-stroke/stroke-types.ts';
import {
  appendStrokeNode,
  createStrokeDraft,
  moveStrokeNode,
  removeLastStrokeNode,
  rollStrokeNode,
  strokeDraftPlacement,
  switchStrokePlane,
  type StrokeDraft,
} from './stroke-draft.ts';

function start(profile = 'chute'): StrokeDraft {
  const draft = createStrokeDraft(profile, 'xy', [10, 20, 30]);
  assert.ok(draft);
  return draft;
}

function append(draft: StrokeDraft, point: V3): StrokeDraft {
  const next = appendStrokeNode(draft, point);
  assert.ok(next);
  return next;
}

describe('world-coordinate stroke drafts', () => {
  it('changes planes through the last node without moving earlier nodes', () => {
    const first = append(start(), [10, 20, 30]);
    const second = append(first, [110, 20, 30]);
    const xz = switchStrokePlane(second, 'xz');
    assert.deepEqual(xz.plane, { axes: 'xz', anchor: [110, 20, 30] });
    assert.equal(xz.nodes, second.nodes);
    const third = append(xz, [110, 20, 130]);
    const yz = switchStrokePlane(third, 'yz');
    const fourth = append(yz, [110, 120, 130]);
    assert.deepEqual(yz.plane, { axes: 'yz', anchor: [110, 20, 130] });
    assert.deepEqual(strokeDraftPlacement(fourth), {
      origin: [10, 20, 30],
      pose: [0, 0, 0, 1],
      stroke: {
        version: 1,
        profile: 'chute',
        nodes: [
          { x: 0, y: 0, z: 0, roll: 0 },
          { x: 100, y: 0, z: 0, roll: 0 },
          { x: 100, y: 0, z: 100, roll: 0 },
          { x: 100, y: 100, z: 100, roll: 0 },
        ],
      },
    });
  });

  it('edits a node in depth and rebases the first node without moving the other world nodes', () => {
    const draft = append(append(append(start(), [10, 20, 30]), [110, 20, 30]), [110, 20, 130]);
    const moved = moveStrokeNode(draft, 1, [110, 20, 60]);
    assert.ok(moved);
    const rebased = moveStrokeNode(moved, 0, [5, 10, 15]);
    assert.ok(rebased);
    assert.deepEqual(draft.nodes[1], { x: 110, y: 20, z: 30, roll: 0 });
    assert.equal(rebased.nodes[2], draft.nodes[2]);
    assert.deepEqual(strokeDraftPlacement(rebased)?.stroke.nodes[1], { x: 105, y: 10, z: 45, roll: 0 });
    assert.deepEqual(strokeDraftPlacement(rebased)?.origin, [5, 10, 15]);
  });

  it('inherits roll and removes only the last node without mutating an earlier draft', () => {
    const first = append(start(), [0, 0, 0]);
    const rolled = rollStrokeNode(first, 0, Math.PI / 2);
    assert.ok(rolled);
    const second = append(rolled, [100, 0, 0]);
    assert.equal(second.nodes[1].roll, Math.PI / 2);
    assert.equal(first.nodes[0].roll, 0);
    assert.deepEqual(removeLastStrokeNode(second), rolled);
    assert.equal(strokeDraftPlacement(rolled), undefined);
  });

  it('rejects nonfinite edits, invalid indices and excess nodes', () => {
    assert.equal(createStrokeDraft('chute', 'xz', [NaN, 0, 0]), undefined);
    let draft = append(start(), [0, 0, 0]);
    assert.equal(appendStrokeNode(draft, [0, Infinity, 0]), undefined);
    assert.equal(moveStrokeNode(draft, -1, [0, 0, 0]), undefined);
    assert.equal(rollStrokeNode(draft, 0, NaN), undefined);
    for (let i = 1; i < STROKE_MAX_NODES; i++) draft = append(draft, [i, 0, 0]);
    assert.equal(appendStrokeNode(draft, [100, 0, 0]), undefined);
    assert.equal(strokeDraftPlacement(draft)?.stroke.nodes.length, STROKE_MAX_NODES);
  });
});
