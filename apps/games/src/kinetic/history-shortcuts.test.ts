import { describe, expect, it } from 'vitest';
import { historyShortcut } from './history-shortcuts.ts';

const key = {
  key: 'z',
  ctrlKey: true,
  metaKey: false,
  altKey: false,
  shiftKey: false,
  isComposing: false,
  defaultPrevented: false,
};

describe('Canvas history key combinations', () => {
  it('recognizes Windows/Linux and Mac undo/redo combinations', () => {
    expect(historyShortcut(key, true)).toBe('undo');
    expect(historyShortcut({ ...key, ctrlKey: false, metaKey: true }, true)).toBe('undo');
    expect(historyShortcut({ ...key, key: 'Z', shiftKey: true }, true)).toBe('redo');
    expect(historyShortcut({ ...key, ctrlKey: false, metaKey: true, shiftKey: true }, true)).toBe('redo');
    expect(historyShortcut({ ...key, key: 'y' }, true)).toBe('redo');
  });

  it('preserves opt-out, composition and unrelated or already handled keyboard input', () => {
    expect(historyShortcut(key, false)).toBeUndefined();
    for (const event of [
      { ...key, ctrlKey: false },
      { ...key, altKey: true },
      { ...key, isComposing: true },
      { ...key, defaultPrevented: true },
      { ...key, key: 'a' },
      { ...key, key: 'y', shiftKey: true },
      { ...key, key: 'y', ctrlKey: false, metaKey: true },
    ])
      expect(historyShortcut(event, true)).toBeUndefined();
  });
});
