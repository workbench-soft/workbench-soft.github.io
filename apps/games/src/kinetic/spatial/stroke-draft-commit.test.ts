import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import type { V3 } from '../../shared/machine-tunnel-frame.ts';
import type { StrokeAllowance } from '../../shared/spatial-stroke/stroke-admission.ts';
import { appendStrokeNode, createStrokeDraft, strokeDraftPlacement, type StrokeDraft } from './stroke-draft.ts';
import { prepareStrokeProposal, type StrokeProposalContext } from './stroke-draft-commit.ts';

function draftOf(...points: V3[]): StrokeDraft {
  let draft = createStrokeDraft('beam', 'xy', [0, 0, 0]);
  assert.ok(draft);
  for (const point of points) {
    draft = appendStrokeNode(draft, point);
    assert.ok(draft);
  }
  return draft;
}

const line = (length: number, z = 0) => draftOf([0, 0, z], [length, 0, z]);
const stock = (count = 1, materialUnits = 3200) =>
  new Map<string, StrokeAllowance>([
    ['beam', { profile: { kind: 'beam', width: 10, height: 8 }, count, materialUnits }],
  ]);

function context(placements: StrokeProposalContext['placements'] = [], allowances = stock()): StrokeProposalContext {
  return { ordinaryParts: 3, placements, allowances, terrain: [] };
}

describe('atomic stroke draft proposals', () => {
  it('returns the complete proposed set and exact material usage without spending inventory', () => {
    const draft = line(100);
    const before = structuredClone(draft);
    const input = context();
    const result = prepareStrokeProposal(draft, input);
    assert.ok(result.ok);
    assert.equal(result.index, 0);
    assert.deepEqual(result.placements, [strokeDraftPlacement(draft)]);
    assert.deepEqual(result.usage.profiles.get('beam'), { count: 1, materialUnits: 1600 });
    assert.deepEqual(draft, before);
    assert.deepEqual(input.placements, []);
    assert.equal(input.allowances.get('beam')?.materialUnits, 3200);
  });
  it('replaces an existing stroke even when no extra count is available', () => {
    const old = strokeDraftPlacement(line(100));
    assert.ok(old);
    const input = context([old]);
    const draft = line(150);
    assert.deepEqual(prepareStrokeProposal(draft, input), {
      ok: false,
      reason: 'placement',
      refusal: { ok: false, reason: 'budget', budget: { ok: false, reason: 'count', index: 1 } },
    });
    const result = prepareStrokeProposal(draft, input, 0);
    assert.ok(result.ok);
    assert.equal(result.index, 0);
    assert.deepEqual(result.placements, [strokeDraftPlacement(draft)]);
    assert.deepEqual(result.usage.profiles.get('beam'), { count: 1, materialUnits: 2400 });
    assert.deepEqual(input.placements, [old]);
  });
  it('charges the complete proposed set against aggregate material', () => {
    const old = strokeDraftPlacement(line(100));
    assert.ok(old);
    const input = context([old], stock(2));
    assert.deepEqual(prepareStrokeProposal(line(101, 100), input), {
      ok: false,
      reason: 'placement',
      refusal: { ok: false, reason: 'budget', budget: { ok: false, reason: 'material', index: 1 } },
    });
    const exact = prepareStrokeProposal(line(100, 100), input);
    assert.ok(exact.ok);
    assert.equal(exact.placements[0], old);
    assert.equal(exact.usage.profiles.get('beam')?.materialUnits, 3200);
  });
  it('preserves the authored terrain refusal and leaves the draft editable', () => {
    const draft = line(100);
    const input: StrokeProposalContext = {
      ...context(),
      terrain: [{ id: 'wall', shape: 'box', x: 50, y: 0, size: { w: 12, h: 20, d: 20 }, material: 'stone' }],
    };
    assert.deepEqual(prepareStrokeProposal(draft, input), {
      ok: false,
      reason: 'placement',
      refusal: { ok: false, reason: 'terrain-wall', index: 0, terrainId: 'wall' },
    });
    assert.equal(draft.nodes.length, 2);
    assert.deepEqual(input.placements, []);
  });
  it('rejects incomplete or malformed drafts and invalid replacement indices', () => {
    assert.deepEqual(prepareStrokeProposal(draftOf([0, 0, 0]), context()), { ok: false, reason: 'incomplete' });
    assert.deepEqual(prepareStrokeProposal({ ...line(100), profile: '' }, context()), {
      ok: false,
      reason: 'invalid-draft',
    });
    for (const index of [-1, 0, 0.5, NaN]) {
      assert.deepEqual(prepareStrokeProposal(line(100), context(), index), {
        ok: false,
        reason: 'invalid-replacement',
      });
    }
  });
});
