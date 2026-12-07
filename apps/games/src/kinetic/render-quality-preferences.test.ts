import { describe, expect, it, vi } from 'vitest';
import { QUALITY_KEY, readQuality, writeQuality } from './render-quality-preferences.ts';

describe('3D quality preference', () => {
  it('accepts every mode, rejects corrupt values and defaults safely', () => {
    for (const mode of ['auto', 'low', 'medium', 'high'] as const)
      expect(readQuality({ getItem: () => mode })).toBe(mode);
    for (const raw of [null, '', 'ultra', 'true', '{"quality":"low"}'])
      expect(readQuality({ getItem: () => raw })).toBe('auto');
    expect(readQuality()).toBe('auto');
    expect(
      readQuality({
        getItem: () => {
          throw Error('denied');
        },
      }),
    ).toBe('auto');
  });

  it('persists locally and reports denied writes rather than claiming saved', () => {
    const setItem = vi.fn<Storage['setItem']>();
    expect(writeQuality({ setItem }, 'medium')).toBe(true);
    expect(setItem).toHaveBeenCalledWith(QUALITY_KEY, 'medium');
    expect(writeQuality(undefined, 'low')).toBe(false);
    expect(
      writeQuality(
        {
          setItem: () => {
            throw Error('quota');
          },
        },
        'high',
      ),
    ).toBe(false);
  });
});
