import { describe, expect, it } from 'vitest';
import { readShortcuts, saveShortcuts } from './shortcut-preferences.ts';

function unavailable(): never {
  throw new Error('Storage unavailable');
}

describe('Canvas shortcut preferences', () => {
  it('preserves the existing opt-out preference and defaults to enabled', () => {
    const values = new Map<string, string>();
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => void values.set(key, value),
    };
    expect(readShortcuts(storage)).toBe(true);
    saveShortcuts(storage, false);
    expect(values.get('kinetic.keyboard-shortcuts')).toBe('off');
    expect(readShortcuts(storage)).toBe(false);
    saveShortcuts(storage, true);
    expect(readShortcuts(storage)).toBe(true);
  });

  it('remains usable without persistent storage', () => {
    expect(readShortcuts(undefined)).toBe(true);
    expect(readShortcuts({ getItem: unavailable })).toBe(true);
    expect(() => saveShortcuts({ setItem: unavailable }, false)).not.toThrow();
  });
});
