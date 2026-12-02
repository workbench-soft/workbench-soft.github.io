import { describe, expect, it } from 'vitest';
import { historyShortcut } from '../public/paint/modules/history-shortcut.js';

const event = (overrides = {}) => ({ key: 'z', code: 'KeyZ', ctrlKey: true, ...overrides });

describe('Paint history shortcuts', () => {
  it('supports undo and both redo shortcuts', () => {
    expect(historyShortcut(event())).toBe('undo');
    expect(historyShortcut(event({ shiftKey: true }))).toBe('redo');
    expect(historyShortcut(event({ key: 'y', code: 'KeyY' }))).toBe('redo');
    expect(historyShortcut(event({ ctrlKey: false, metaKey: true }))).toBe('undo');
  });

  it('supports non-Latin layouts without hijacking Latin shortcuts', () => {
    expect(historyShortcut(event({ key: 'я' }))).toBe('undo');
    expect(historyShortcut(event({ key: 'н', code: 'KeyY' }))).toBe('redo');
    expect(historyShortcut(event({ key: 'w' }))).toBeNull();
  });

  it('preserves text editing and ignores unrelated events', () => {
    expect(historyShortcut(event(), true)).toBeNull();
    expect(historyShortcut(event({ ctrlKey: false }))).toBeNull();
    expect(historyShortcut(event({ isComposing: true }))).toBeNull();
    expect(historyShortcut(event({ defaultPrevented: true }))).toBeNull();
    expect(historyShortcut(event({ altKey: true }))).toBeNull();
  });
});
