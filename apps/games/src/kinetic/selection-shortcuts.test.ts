import { describe, expect, it } from 'vitest';
import { selectionShortcut } from './selection-shortcuts.ts';

const key = {
  key: 'c',
  ctrlKey: true,
  metaKey: false,
  altKey: false,
  shiftKey: false,
  isComposing: false,
  defaultPrevented: false,
};
describe('Canvas selection shortcuts', () => {
  it('maps Copy, Paste, Duplicate and unmodified Delete without adding Cut', () => {
    for (const modifier of [
      { ctrlKey: true, metaKey: false },
      { ctrlKey: false, metaKey: true },
    ]) {
      for (const [name, action] of [
        ['c', 'copy'],
        ['v', 'paste'],
        ['d', 'duplicate'],
      ] as const)
        expect(selectionShortcut({ ...key, ...modifier, key: name.toUpperCase() }, true)).toBe(action);
    }
    for (const name of ['Delete', 'Backspace'])
      expect(selectionShortcut({ ...key, ctrlKey: false, key: name }, true)).toBe('delete');
    expect(selectionShortcut({ ...key, key: 'x' }, true)).toBeUndefined();
  });
  it('honours opt-out, composition, modifiers and already handled events', () => {
    expect(selectionShortcut(key, false)).toBeUndefined();
    for (const change of [
      { ctrlKey: false },
      { altKey: true },
      { shiftKey: true },
      { isComposing: true },
      { defaultPrevented: true },
    ])
      expect(selectionShortcut({ ...key, ...change }, true)).toBeUndefined();
  });
});
