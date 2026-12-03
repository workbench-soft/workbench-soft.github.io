import { describe, expect, it } from 'vitest';
import { consumeEdit } from '../../worker/machine-rate-limit.ts';

describe('Collaborative edit burst limit', () => {
  it('accepts rapid normal edits and rejects sustained flooding', () => {
    const bucket = { last: 0, tokens: 8 };
    const burst = Array.from({ length: 8 }, () => consumeEdit(bucket, 100));
    expect(burst.every(Boolean)).toBe(true);
    expect(consumeEdit(bucket, 100)).toBe(false);
    expect(consumeEdit(bucket, 134)).toBe(false);
    expect(consumeEdit(bucket, 135)).toBe(true);
    expect(consumeEdit(bucket, 135)).toBe(false);
  });
});
