import { describe, expect, it, vi } from 'vitest';
import { render, type ComponentProps, type VNode } from 'preact';
import { bindShortcuts } from './shortcuts.ts';
import { rotatePlacement } from './placement-ui.ts';
import { performPartAction } from './part-actions-ui.ts';
import { placementState } from './placement-test-support.ts';
import type { ShortcutSettings } from '../components/kinetic/ShortcutSettings.tsx';

vi.mock('preact', async (original) => ({
  ...(await original<typeof import('preact')>()),
  render: vi.fn<typeof render>(),
}));
vi.mock('./dom.ts', () => ({ el: () => ({}) }));
vi.mock('./library-preferences.ts', () => ({ browserStorage: () => undefined }));
vi.mock('./shortcut-preferences.ts', () => ({ readShortcuts: () => true, saveShortcuts: vi.fn<() => void>() }));
vi.mock('./placement-ui.ts', () => ({ rotatePlacement: vi.fn<typeof rotatePlacement>() }));
vi.mock('./part-actions-ui.ts', () => ({ performPartAction: vi.fn<typeof performPartAction>() }));
const key = (target: unknown, value: string, extra = {}) => ({
  target,
  key: value,
  repeat: false,
  isComposing: false,
  defaultPrevented: false,
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  shiftKey: false,
  preventDefault: vi.fn<() => void>(),
  ...extra,
});

describe('Native placement shortcut boundary', () => {
  it('rotates on the focused canvas, reverses with Shift, and preserves fields, modifiers and opt-out', () => {
    const s = placementState();
    let handler!: (event: KeyboardEvent) => void;
    Object.assign(s.board, {
      addEventListener: (_: string, value: typeof handler) => {
        handler = value;
      },
    });
    bindShortcuts(s);
    handler(key(s.board, 'r') as unknown as KeyboardEvent);
    handler(key(s.board, 'R', { shiftKey: true }) as unknown as KeyboardEvent);
    expect(rotatePlacement).toHaveBeenNthCalledWith(1, s, 1);
    expect(rotatePlacement).toHaveBeenNthCalledWith(2, s, -1);
    for (const event of [key({}, 'r'), key(s.board, 'r', { ctrlKey: true }), key(s.board, 'r', { repeat: true })])
      handler(event as unknown as KeyboardEvent);
    expect(rotatePlacement).toHaveBeenCalledTimes(2);
    handler(key(s.board, 'Enter', { repeat: true }) as unknown as KeyboardEvent);
    expect(performPartAction).not.toHaveBeenCalled();
    handler(key(s.board, 'Enter') as unknown as KeyboardEvent);
    expect(performPartAction).toHaveBeenCalledExactlyOnceWith(s, 'place');
    const settings = (vi.mocked(render).mock.calls[0][0] as VNode<ComponentProps<typeof ShortcutSettings>>).props;
    settings.onChange(false);
    handler(key(s.board, 'r') as unknown as KeyboardEvent);
    handler(key(s.board, 'Enter') as unknown as KeyboardEvent);
    expect(rotatePlacement).toHaveBeenCalledTimes(2);
    expect(performPartAction).toHaveBeenCalledOnce();
  });
});
