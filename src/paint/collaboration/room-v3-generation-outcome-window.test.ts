import { expect, it } from 'vitest';
import { provesStaleGeneration } from '../../../apps/paint/worker/generation-outcome-window';
import { documentV2Limits } from './document-v2-types';

it('proves absence only inside the complete retained receipt window', () => {
  const count = documentV2Limits.generationReceipts;
  const keys = Array.from({ length: count }, (_, i) => 'generation:member:' + i);
  const record = { epoch: count + 2, revision: 100, generationReceipts: keys };
  expect(provesStaleGeneration(record, 2, 2, 'missing')).toBe(true);
  expect(provesStaleGeneration(record, 1, 1, 'missing')).toBe(false);
  expect(provesStaleGeneration(record, 2, 2, keys[0]!)).toBe(false);
  expect(provesStaleGeneration({ ...record, generationReceipts: keys.slice(1) }, 2, 2, 'missing')).toBe(false);
  expect(provesStaleGeneration({ ...record, generationReceipts: keys.map(() => keys[0]!) }, 2, 2, 'missing')).toBe(
    false,
  );
  expect(provesStaleGeneration(record, record.epoch, 99, 'missing')).toBe(true);
  expect(provesStaleGeneration(record, record.epoch, 100, 'missing')).toBe(false);
  expect(provesStaleGeneration(record, record.epoch + 1, 99, 'missing')).toBe(false);
});
