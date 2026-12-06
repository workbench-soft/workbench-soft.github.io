import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, type ComponentProps, type VNode } from 'preact';
import { updatePreciseEdit } from './precise-edit.ts';
import { updateLinkPicker } from './link-picker.ts';
import type { PrecisePanel } from '../components/kinetic/PrecisePanel.tsx';
import type { ConnectionPicker } from '../components/kinetic/ConnectionPicker.tsx';
import { part } from '../shared/machine-puzzle-builder.ts';
import type { EditorState } from './state.ts';
import { rememberSaveStatus } from './save-status-state.ts';
import { runClient } from './run-control-state.ts';

vi.mock('preact', async (original) => ({
  ...(await original<typeof import('preact')>()),
  render: vi.fn<typeof render>(),
}));
vi.mock('./dom.ts', () => ({ el: () => ({}) }));

const state = () =>
  ({
    design: {
      parts: [part('a', 'ball', 100, 100), part('b', 'ball', 200, 100)],
      links: [{ id: 'link', from: 'a', to: 'b', length: 100 }],
    },
    selected: 'a',
    selectedIds: new Set(['a']),
    selectedLink: 'link',
    connected: true,
    running: false,
    send: vi.fn<EditorState['send']>(() => true),
  }) as unknown as EditorState;

function props<P>() {
  return (vi.mocked(render).mock.calls.at(-1)![0] as VNode<P>).props;
}

beforeEach(() => vi.clearAllMocks());
describe('Group precise and connection handler guards', () => {
  it('rejects a saved precise-apply callback after selecting a group and disables its fields', () => {
    const s = state();
    updatePreciseEdit(s);
    const original = props<ComponentProps<typeof PrecisePanel>>();
    expect(original.enabled).toBe(true);
    s.selectedIds.add('b');
    expect(original.onApply(original.pose.key, ['120', '100', '0'], [true, false, false])).toBe(
      'Position cannot be edited right now.',
    );
    expect(s.send).not.toHaveBeenCalled();
    updatePreciseEdit(s);
    expect(props<ComponentProps<typeof PrecisePanel>>().enabled).toBe(false);
  });

  it('rejects a saved unlink callback after selecting a group and restores single-part unlink', () => {
    const s = state();
    updateLinkPicker(s);
    const original = props<ComponentProps<typeof ConnectionPicker>>();
    expect(original.enabled).toBe(true);
    s.selectedIds.add('b');
    original.onRemove();
    expect(s.send).not.toHaveBeenCalled();
    updateLinkPicker(s);
    expect(props<ComponentProps<typeof ConnectionPicker>>().enabled).toBe(false);
    s.selectedIds.delete('b');
    original.onRemove();
    expect(s.send).toHaveBeenCalledExactlyOnceWith({ t: 'unlink', id: 'link' });
  });

  it.each(['pending', 'paused', 'offline', 'viewer', 'run-pending', 'run-error'] as const)(
    'rechecks %s before removing one connection',
    (mode) => {
      const s = state();
      updateLinkPicker(s);
      const original = props<ComponentProps<typeof ConnectionPicker>>();
      if (mode === 'pending') rememberSaveStatus(s, 'waiting');
      if (mode === 'paused') s.phase = 'paused';
      if (mode === 'offline') s.connected = false;
      if (mode === 'viewer') s.member = { role: 'viewer' } as EditorState['member'];
      if (mode === 'run-pending') runClient(s).status = 'pending';
      if (mode === 'run-error') runClient(s).status = 'error';
      original.onRemove();
      expect(s.send).not.toHaveBeenCalled();
      updateLinkPicker(s);
      expect(props<ComponentProps<typeof ConnectionPicker>>()).toMatchObject({
        enabled: false,
        reason: expect.any(String),
      });
    },
  );
});
