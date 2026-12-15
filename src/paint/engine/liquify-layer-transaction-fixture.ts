import { expect } from 'vitest';
import { createLiquifyLayerTransaction } from './liquify-layer-transaction.js';
import { createLiquifySession } from './liquify-session.js';
import type { LiquifyDab } from './liquify-dab.js';
import { sourceRaster } from './liquify-test-fixture.js';

export const brush: LiquifyDab = {
  center: { x: 96.5, y: 48.5 },
  delta: { x: 6, y: 0 },
  size: 32,
  strength: 1,
  feather: 0.5,
  mode: 'push',
};

export function setup(commit: (assertCurrent: () => void) => Promise<void> = async (guard) => guard()) {
  let valid = true;
  let commits = 0;
  const source = sourceRaster();
  const original = source.data.slice();
  const raster = createLiquifySession(source, () => {});
  const transaction = createLiquifyLayerTransaction(raster, {
    assertCurrent() {
      if (!valid) throw new Error('Target changed.');
    },
    async commit(guard) {
      commits++;
      await commit(guard);
    },
  });
  return {
    transaction,
    invalidate: () => (valid = false),
    commits: () => commits,
    unchanged: () => expect(source.data).toEqual(original),
  };
}
