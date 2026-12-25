import { expect, it, vi } from 'vitest';
import { render, type ComponentProps, type VNode } from 'preact';
import type { ConnectionPicker } from '../components/kinetic/ConnectionPicker.tsx';
import type { EditorState } from './state.ts';
import { runClient } from './run-control-state.ts';
import { updateRunAvailability } from './run-control-availability.ts';
import { updateArrangement } from './arrange-ui.ts';
import { projectPanels } from './project-panels-loader.ts';
import { updateReplayControls } from './replay-ui.ts';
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
vi.mock('./arrange-ui.ts', () => ({ updateArrangement: vi.fn<() => void>() }));
vi.mock('./project-panels-loader.ts', () => ({ projectPanels: { update: vi.fn<() => void>() } }));
vi.mock('./replay-ui.ts', () => ({ updateReplayControls: vi.fn<() => void>() }));

const picker = () => (vi.mocked(render).mock.calls.at(-1)![0] as VNode<ComponentProps<typeof ConnectionPicker>>).props;

it('refreshes the selected connection and its reason when a simulation receipt becomes pending or fails', () => {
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
  expect(updateArrangement).toHaveBeenCalledWith(s);
  expect(projectPanels.update).toHaveBeenCalledWith(s);
  expect(updateReplayControls).toHaveBeenCalledWith(s);
  const available = picker();
  expect(available).toMatchObject({ enabled: true, selected: 'link', reason: '' });
  for (const status of ['saving', 'pending', 'error'] as const) {
    runClient(s).status = status;
    updateRunAvailability(s);
    expect(picker()).toMatchObject({
      enabled: false,
      selected: 'link',
      reason: expect.stringContaining('pending simulation control'),
    });
    available.onRemove();
    expect(s.send).not.toHaveBeenCalled();
  }
  runClient(s).status = 'idle';
  updateRunAvailability(s);
  expect(picker()).toMatchObject({ enabled: true, selected: 'link', reason: '' });
  picker().onRemove();
  expect(s.send).toHaveBeenCalledExactlyOnceWith({ t: 'unlink', id: 'link' });
});
