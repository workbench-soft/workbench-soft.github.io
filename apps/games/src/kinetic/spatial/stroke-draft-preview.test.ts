import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import type { V3 } from '../../shared/machine-tunnel-frame.ts';
import type { StrokeAllowance } from '../../shared/spatial-stroke/stroke-admission.ts';
import { compileStrokeMesh } from '../../shared/spatial-stroke/stroke-mesh.ts';
import { STROKE_MAX_NODES } from '../../shared/spatial-stroke/stroke-types.ts';
import { appendStrokeNode, createStrokeDraft, type StrokeDraft } from './stroke-draft.ts';
import { previewStrokeDraft } from './stroke-draft-preview.ts';

const profile = { kind: 'chute', width: 40, wall: 4, rimHeight: 20 } as const;
const allowances = new Map<string, StrokeAllowance>([['chute', { profile, count: 1, materialUnits: 100000 }]]);
function draftOf(...points: V3[]): StrokeDraft {
  let draft = createStrokeDraft('chute', 'xy', [0, 0, 0]);
  assert.ok(draft);
  for (const point of points) {
    draft = appendStrokeNode(draft, point);
    assert.ok(draft);
  }
  return draft;
}

describe('shared spatial stroke draft preview', () => {
  it('keeps incomplete drafts editable and uses the same mesh for a temporary and committed node', () => {
    assert.deepEqual(previewStrokeDraft(draftOf(), allowances), { state: 'incomplete' });
    const draft = draftOf([10, 20, 30]);
    assert.deepEqual(previewStrokeDraft(draft, allowances), { state: 'incomplete' });
    const point: V3 = [110, 20, 30];
    const preview = previewStrokeDraft(draft, allowances, point);
    assert.equal(preview.state, 'geometry');
    if (preview.state !== 'geometry') return;
    assert.equal(preview.compiled.path.materialLength, 100);
    assert.deepEqual(preview.placement.origin, [10, 20, 30]);
    assert.equal(draft.nodes.length, 1);
    const committed = appendStrokeNode(draft, point);
    assert.ok(committed);
    assert.deepEqual(previewStrokeDraft(committed, allowances), preview);
  });
  it('uses the exact shared mesh and profile for a nonplanar rounded path', () => {
    const draft = draftOf([10, 20, 30], [210, 20, 30], [210, 20, 230], [210, 220, 230]);
    const preview = previewStrokeDraft(draft, allowances);
    assert.ok(preview.state === 'geometry');
    assert.deepEqual(preview.compiled, compileStrokeMesh(preview.placement.stroke, profile));
    assert.ok(preview.compiled.frames.length > draft.nodes.length);
    assert.equal(allowances.get('chute')?.materialUnits, 100000);
  });
  it('requires a level-owned profile rather than accepting an arbitrary profile ID', () => {
    const draft = draftOf([0, 0, 0], [100, 0, 0]);
    assert.deepEqual(previewStrokeDraft(draft, new Map()), {
      state: 'invalid',
      error: { ok: false, reason: 'unauthorized-profile' },
    });
  });
  it('preserves compiler diagnostics and leaves a bad temporary node editable', () => {
    const draft = draftOf([0, 0, 0], [200, 0, 0]);
    assert.deepEqual(previewStrokeDraft(draft, allowances, [0, 0, 0]), {
      state: 'invalid',
      error: { ok: false, reason: 'reverse', index: 1 },
    });
    assert.equal(previewStrokeDraft(draft, allowances, [200, 0, 200]).state, 'geometry');
    assert.equal(draft.nodes.length, 2);
  });
  it('rejects an invalid pointer or excess node without spending inventory', () => {
    const draft = draftOf([0, 0, 0]);
    assert.deepEqual(previewStrokeDraft(draft, allowances, [NaN, 0, 0]), {
      state: 'invalid',
      error: { ok: false, reason: 'invalid-node' },
    });
    const full = draftOf(...Array.from({ length: STROKE_MAX_NODES }, (_, i): V3 => [i * 100, 0, 0]));
    assert.deepEqual(previewStrokeDraft(full, allowances, [6500, 0, 0]), {
      state: 'invalid',
      error: { ok: false, reason: 'node-limit' },
    });
    assert.equal(full.nodes.length, STROKE_MAX_NODES);
  });
});
