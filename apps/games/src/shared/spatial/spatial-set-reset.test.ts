import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import { spatialSetResetSources } from './spatial-set-reset.ts';

const set = { id: 'set' };
const reset = { id: 'reset' };
const latch = 'latch';

describe('spatial SET/RESET truth table', () => {
  it('starts low, sets, holds, and gives RESET priority over SET and retained state', () => {
    for (const held of [false, true]) {
      for (const setHigh of [false, true]) {
        for (const resetHigh of [false, true]) {
          const active = new Set<string>();
          if (held) active.add(latch);
          if (setHigh) active.add(set.id);
          if (resetHigh) active.add(reset.id);
          const before = new Set(active);
          const result = spatialSetResetSources(latch, { set, reset }, active);
          assert.deepEqual(result, !resetHigh && (held || setHigh) ? [set] : undefined);
          assert.deepEqual(active, before);
        }
      }
    }
  });
  it('fails low with either missing named input, even after a previous high output', () => {
    const active = new Set([latch, set.id]);
    assert.equal(spatialSetResetSources(latch, undefined, active), undefined);
    assert.equal(spatialSetResetSources(latch, { set }, active), undefined);
    assert.equal(spatialSetResetSources(latch, { reset }, active), undefined);
  });
});
