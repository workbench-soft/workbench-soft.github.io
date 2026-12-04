import { describe, expect, it, vi } from 'vitest';
import { render, type ComponentProps, type VNode } from 'preact';
import { bindShortcuts } from './shortcuts.ts';
import { performSelectionAction } from './selection-actions.ts';
import type { ShortcutSettings } from '../components/kinetic/ShortcutSettings.tsx';
import { selectionActionState } from './selection-action-test-support.ts';

vi.mock('preact', async (original) => ({
  ...(await original<typeof import('preact')>()),
  render: vi.fn<typeof render>(),
}));
vi.mock('./dom.ts', () => ({ el: () => ({}) }));
vi.mock('./library-preferences.ts', () => ({ browserStorage: () => undefined }));
vi.mock('./shortcut-preferences.ts', () => ({ readShortcuts: () => true, saveShortcuts: vi.fn<() => void>() }));
vi.mock('./selection-actions.ts', () => ({ performSelectionAction: vi.fn<typeof performSelectionAction>() }));
vi.mock('./history-ui.ts', () => ({ performHistoryAction: vi.fn<() => void>() }));
const event = (target: unknown, repeat = false) => ({
  target,
  key: 'd',
  ctrlKey: true,
  metaKey: false,
  altKey: false,
  shiftKey: false,
  repeat,
  isComposing: false,
  defaultPrevented: false,
  preventDefault: vi.fn<() => void>(),
});

describe('Canvas-only selection shortcut binding', () => {
  it('leaves native field shortcuts alone and honours opt-out and key repeat on the canvas', () => {
    const s = selectionActionState();
    let handler!: (event: KeyboardEvent) => void;
    Object.assign(s.board, {
      addEventListener: (_: string, listen: typeof handler) => {
        handler = listen;
      },
    });
    bindShortcuts(s);
    const field = event({ tagName: 'TEXTAREA' });
    handler(field as unknown as KeyboardEvent);
    expect(field.preventDefault).not.toHaveBeenCalled();
    expect(performSelectionAction).not.toHaveBeenCalled();
    const board = event(s.board);
    handler(board as unknown as KeyboardEvent);
    expect(board.preventDefault).toHaveBeenCalledOnce();
    expect(performSelectionAction).toHaveBeenCalledExactlyOnceWith(s, 'duplicate');
    handler(event(s.board, true) as unknown as KeyboardEvent);
    expect(performSelectionAction).toHaveBeenCalledOnce();
    const tree = vi.mocked(render).mock.calls.at(-1)![0] as VNode<ComponentProps<typeof ShortcutSettings>>;
    tree.props.onChange(false);
    const disabled = event(s.board);
    handler(disabled as unknown as KeyboardEvent);
    expect(disabled.preventDefault).not.toHaveBeenCalled();
    expect(performSelectionAction).toHaveBeenCalledOnce();
  });
});
