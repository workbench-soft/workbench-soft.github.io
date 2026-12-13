import { expect, it, vi } from 'vitest';
import { render, type ComponentProps, type VNode } from 'preact';
import { ConnectionPicker } from '../components/kinetic/ConnectionPicker.tsx';
import type { EditorState } from './state.ts';
import { runClient } from './run-control-state.ts';
import { updateRunAvailability } from './run-control-availability.ts';
import { part } from '../shared/machine-puzzle-builder.ts';

vi.mock('preact', async (original) => ({
  ...(await original<typeof import('preact')>()),
  render: vi.fn<typeof render>(),
}));
vi.mock('./dom.ts', () => ({ el: () => ({}) }));
vi.mock('./mission-selector-ui.ts', () => ({ updateMissionSelector: vi.fn<() => void>() }));
vi.mock('./campaign-jump-ui.ts', () => ({ updateCampaignJump: vi.fn<() => void>() }));
vi.mock('./transport-ui.ts', () => ({ updateTransport: vi.fn<() => void>() }));
vi.mock('./selection-actions-ui.ts', () => ({ updateSelectionActions: vi.fn<() => void>() }));
vi.mock('./part-actions-ui.ts', () => ({ updatePartActions: vi.fn<() => void>() }));
vi.mock('./history-ui.ts', () => ({ updateHistory: vi.fn<() => void>() }));
vi.mock('./precise-edit.ts', () => ({ updatePreciseEdit: vi.fn<() => void>() }));
vi.mock('./part-settings-ui.ts', () => ({ updatePartSettings: vi.fn<() => void>() }));
vi.mock('./connection-ui.ts', () => ({ updateConnectionControls: vi.fn<() => void>() }));
vi.mock('./inspection-ui.ts', () => ({ updateInspection: vi.fn<() => void>() }));
vi.mock('./replay-ui.ts', () => ({ updateReplayControls: vi.fn<() => void>() }));

const picker = () =>
  vi
    .mocked(render)
    .mock.calls.map(([node]) => node as VNode<ComponentProps<typeof ConnectionPicker>>)
    .findLast((node) => node.type === ConnectionPicker)!.props;

it('refreshes removal availability and rejects retained callbacks during runs or unresolved run commands', () => {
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
    send: vi.fn<EditorState['send']>(() => true),
  } as unknown as EditorState;
  runClient(s).status = 'idle';
  updateRunAvailability(s);
  const available = picker();
  expect(available).toMatchObject({ enabled: true, selected: 'link' });
  for (const phase of ['paused', 'running', 'victory', 'timeout'] as const) {
    s.phase = phase;
    updateRunAvailability(s);
    expect(picker()).toMatchObject({ enabled: false, selected: 'link' });
    available.onRemove();
    expect(s.send).not.toHaveBeenCalled();
  }
  s.phase = 'edit';
  for (const status of ['loading', 'saving', 'pending', 'offline', 'error'] as const) {
    runClient(s).status = status;
    updateRunAvailability(s);
    expect(picker()).toMatchObject({ enabled: false, selected: 'link' });
    available.onRemove();
    expect(s.send).not.toHaveBeenCalled();
  }
  runClient(s).status = 'idle';
  updateRunAvailability(s);
  expect(picker()).toMatchObject({ enabled: true, selected: 'link' });
  picker().onRemove();
  expect(s.send).toHaveBeenCalledExactlyOnceWith({ t: 'unlink', id: 'link' });
});
