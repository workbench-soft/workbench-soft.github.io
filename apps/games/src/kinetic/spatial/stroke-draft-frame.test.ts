import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import { normalQuat } from '../../shared/machine-space.ts';
import { add, turn, type V3 } from '../../shared/machine-tunnel-frame.ts';
import { compileStrokeMesh } from '../../shared/spatial-stroke/stroke-mesh.ts';
import { nodePoint } from '../../shared/spatial-stroke/stroke-types.ts';
import {
  appendStrokeNode,
  moveStrokeNode,
  removeLastStrokeNode,
  rollStrokeNode,
  strokeDraftPlacement,
  switchStrokePlane,
  type StrokeDraftPlacement,
} from './stroke-draft.ts';
import { openStrokeDraft } from './stroke-draft-frame.ts';

const placed: StrokeDraftPlacement = {
  origin: [30, -20, 50],
  pose: normalQuat([0.2, -0.3, 0.4, 0.8]),
  stroke: {
    version: 1,
    profile: 'chute',
    nodes: [
      { x: 0, y: 0, z: 0, roll: 0.1 },
      { x: 150, y: 0, z: 0, roll: 0.3 },
      { x: 150, y: 120, z: 60, roll: -0.4 },
    ],
  },
};

function worldPoints(placement: StrokeDraftPlacement): V3[] {
  return placement.stroke.nodes.map((node) => add(placement.origin, turn(normalQuat(placement.pose), nodePoint(node))));
}

function closePoint(actual: V3, expected: V3) {
  assert.ok(Math.hypot(...actual.map((v, i) => v - expected[i])) < 1e-9);
}

describe('reopening a posed spatial stroke', () => {
  it('preserves the exact placement and mesh across plane switches', () => {
    const draft = openStrokeDraft(placed, 'xy');
    assert.ok(draft);
    assert.deepEqual(draft.nodes.map(nodePoint), worldPoints(placed));
    assert.deepEqual(draft.plane.anchor, nodePoint(draft.nodes[2]));
    const result = strokeDraftPlacement(switchStrokePlane(draft, 'yz'));
    assert.deepEqual(result, placed);
    const profile = { kind: 'chute', width: 20, wall: 2, rimHeight: 10 } as const;
    const before = compileStrokeMesh(placed.stroke, profile);
    const after = compileStrokeMesh(result?.stroke, profile);
    assert.ok(before.ok && after.ok);
    assert.deepEqual(after.mesh, before.mesh);
  });
  it('changes only roll when world coordinates are unchanged', () => {
    const draft = openStrokeDraft(placed, 'xy');
    assert.ok(draft);
    const rolled = rollStrokeNode(draft, 1, 0.9);
    assert.ok(rolled);
    const result = strokeDraftPlacement(rolled);
    assert.ok(result);
    assert.deepEqual(result.stroke.nodes[1], { ...placed.stroke.nodes[1], roll: 0.9 });
    assert.deepEqual(result.stroke.nodes[2], placed.stroke.nodes[2]);
    assert.deepEqual(strokeDraftPlacement(draft), placed);
  });
  it('moves a node and rebases the origin without moving other world nodes', () => {
    const draft = openStrokeDraft(placed, 'xz');
    assert.ok(draft);
    const moved = moveStrokeNode(draft, 1, [80, 95, 110]);
    assert.ok(moved);
    const rebased = moveStrokeNode(moved, 0, [-10, 10, 30]);
    assert.ok(rebased);
    const result = strokeDraftPlacement(rebased);
    assert.ok(result);
    assert.deepEqual(result.origin, [-10, 10, 30]);
    assert.deepEqual(result.pose, placed.pose);
    assert.deepEqual(result.stroke.nodes[0], { x: 0, y: 0, z: 0, roll: 0.1 });
    worldPoints(result).forEach((point, i) => closePoint(point, nodePoint(rebased.nodes[i])));
    assert.deepEqual(strokeDraftPlacement(draft), placed);
  });
  it('appends and removes nodes without losing the original frame', () => {
    const draft = openStrokeDraft(placed, 'yz');
    assert.ok(draft);
    const added = appendStrokeNode(draft, [200, 300, 400]);
    assert.ok(added);
    const result = strokeDraftPlacement(added);
    assert.ok(result);
    closePoint(worldPoints(result)[3], [200, 300, 400]);
    assert.deepEqual(strokeDraftPlacement(removeLastStrokeNode(added)), placed);
  });
  it('rejects malformed placement shapes and frames', () => {
    assert.equal(openStrokeDraft({ ...placed, origin: [NaN, 0, 0] }, 'xy'), undefined);
    assert.equal(openStrokeDraft({ ...placed, pose: [0, 0, 0, 0] }, 'xy'), undefined);
    assert.equal(openStrokeDraft({ ...placed, pose: [0, 0, 0, 1.1] }, 'xy'), undefined);
    assert.equal(openStrokeDraft({ ...placed, stroke: { ...placed.stroke, version: 2 } }, 'xy'), undefined);
  });
});
