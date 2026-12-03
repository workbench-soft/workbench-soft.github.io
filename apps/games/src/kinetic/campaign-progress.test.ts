import { describe, expect, it } from 'vitest';
import { recordCompletion } from './campaign-progress.ts';
import { FIRST_CAMPAIGN } from '../shared/machine-levels.ts';

function storageWith(initial: string) {
  let value = initial;
  return {
    getItem: () => value,
    setItem: (_key: string, next: string) => {
      value = next;
    },
  };
}

function unavailable(): never {
  throw new Error('Storage unavailable');
}

describe('Device campaign history', () => {
  it('preserves legacy IDs and counts each completed mission once', () => {
    const storage = storageWith('[1,-19,1]');
    expect(recordCompletion(storage, FIRST_CAMPAIGN, true)).toBe(2);
    expect(recordCompletion(storage, -20, false)).toBe(2);
    expect(recordCompletion(storage, -20, true)).toBe(3);
    expect(recordCompletion(storage, -20, true)).toBe(3);
    expect(recordCompletion(storage, -1, true)).toBe(3);
    expect(storage.getItem()).toBe('[1,-19,-20]');
  });

  it('ignores malformed values and caps newly written history', () => {
    expect(recordCompletion(storageWith('[1,null,"2",1.5]'), -1, false)).toBe(1);
    const storage = storageWith(JSON.stringify(Array.from({ length: 2000 }, (_, i) => i + 1)));
    expect(recordCompletion(storage, -19, true)).toBe(2000);
    expect(JSON.parse(storage.getItem())).toHaveLength(2000);
  });

  it('reports unavailable storage without losing room progress', () => {
    expect(recordCompletion(undefined, -19, true)).toBeNull();
    expect(recordCompletion(storageWith('invalid'), -19, true)).toBeNull();
    expect(recordCompletion({ getItem: unavailable, setItem: unavailable }, -19, true)).toBeNull();
  });
});
