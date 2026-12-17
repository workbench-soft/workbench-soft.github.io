import { expect, it, vi } from 'vitest';
import { render, type ComponentProps, type VNode } from 'preact';
import { ConnectionPicker } from '../components/kinetic/ConnectionPicker.tsx';
import { ConnectAction } from '../components/kinetic/ConnectionControls.tsx';
import type { EditorState } from './state.ts';
import { showSaveStatus } from './save-status-ui.ts';
import { updateConnectionControls } from './connection-ui.ts';
import { updateLinkPicker } from './link-picker.ts';
import { part } from '../shared/machine-puzzle-builder.ts';

vi.mock('preact', async (original) => ({
  ...(await original<typeof import('preact')>()),
  render: vi.fn<typeof render>(),
}));
vi.mock('./dom.ts', () => ({ el: (id: string) => (id === 'saved-groups-panel' ? null : {}) }));
vi.mock('./transport-ui.ts', () => ({ updateTransport: vi.fn<() => void>() }));
vi.mock('./selection-actions-ui.ts', () => ({ updateSelectionActions: vi.fn<() => void>() }));
vi.mock('./part-actions-ui.ts', () => ({ updatePartActions: vi.fn<() => void>() }));
vi.mock('./history-ui.ts', () => ({ updateHistory: vi.fn<() => void>() }));

function props<P>(type: unknown) {
  const call = vi
    .mocked(render)
    .mock.calls.findLast(([node]) => node && typeof node === 'object' && 'type' in node && node.type === type);
  expect(call, 'The affected connection control refreshes with the save status').toBeDefined();
  return (call![0] as VNode<P>).props;
}

it('refreshes port actions and removal after edit storage changes without a scene snapshot', () => {
  const s = {
    design: {
      parts: [part('a', 'ball', 100, 100), part('b', 'ball', 200, 100)],
      links: [{ id: 'link', from: 'a', to: 'b', length: 100 }],
    },
    level: -1,
    selected: 'a',
    selectedIds: new Set(['a']),
    selectedLink: 'link',
    connected: true,
    running: false,
    phase: 'edit',
    member: { role: 'editor' },
    revision: { rev: 1, editProtocol: 1 },
    send: vi.fn<EditorState['send']>(() => true),
    invalidate: vi.fn<EditorState['invalidate']>(),
  } as unknown as EditorState;
  showSaveStatus(s, 'saved');
  updateConnectionControls(s);
  updateLinkPicker(s);
  const connect = props<ComponentProps<typeof ConnectAction>>(ConnectAction);
  const remove = props<ComponentProps<typeof ConnectionPicker>>(ConnectionPicker);
  expect(connect.model.canConnect).toBe(true);
  expect(remove).toMatchObject({ enabled: true, selected: 'link' });
  for (const status of ['saving', 'waiting', 'error'] as const) {
    showSaveStatus(s, status);
    expect(props<ComponentProps<typeof ConnectAction>>(ConnectAction).model.canConnect).toBe(false);
    expect(props<ComponentProps<typeof ConnectionPicker>>(ConnectionPicker)).toMatchObject({
      enabled: false,
      selected: 'link',
      reason: expect.stringContaining(status === 'error' ? 'storage is unavailable' : 'pending edit'),
    });
    connect.onAction();
    remove.onRemove();
    expect(s.send).not.toHaveBeenCalled();
  }
  showSaveStatus(s, 'saved');
  expect(props<ComponentProps<typeof ConnectAction>>(ConnectAction).model.canConnect).toBe(true);
  expect(props<ComponentProps<typeof ConnectionPicker>>(ConnectionPicker)).toMatchObject({ enabled: true, reason: '' });
  remove.onRemove();
  expect(s.send).toHaveBeenCalledExactlyOnceWith({ t: 'unlink', id: 'link' });
  expect(s.invalidate).toHaveBeenCalledTimes(5);
});
