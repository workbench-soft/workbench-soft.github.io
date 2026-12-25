import { describe, expect, it, vi } from 'vitest';
import { render, type ComponentProps, type VNode } from 'preact';
import { ArrangePanel } from '../components/kinetic/ArrangePanel.tsx';
import { arrangeState } from './arrange-test-support.ts';
import { runClient } from './run-control-state.ts';
import { updateRunAvailability } from './run-control-availability.ts';
import { updateMissionSelector } from './mission-selector-ui.ts';
import { updateCampaignJump } from './campaign-jump-ui.ts';
import { updateLinkPicker } from './link-picker.ts';
import { projectPanels } from './project-panels-loader.ts';
import { updateReplayControls } from './replay-ui.ts';
import { rotationHandle } from './rotation-handle.ts';
import { beginRotationDrag, moveRotationDrag } from './rotation-drag.ts';
import { rotationDrags } from './rotation-state.ts';

vi.mock('preact', async (original) => ({
  ...(await original<typeof import('preact')>()),
  render: vi.fn<typeof render>(),
}));
vi.mock('./dom.ts', () => ({ el: () => ({}) }));
vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
vi.mock('./inspector.ts', () => ({ inspector: vi.fn<() => void>() }));
vi.mock('./mission-selector-ui.ts', () => ({ updateMissionSelector: vi.fn<() => void>() }));
vi.mock('./campaign-jump-ui.ts', () => ({ updateCampaignJump: vi.fn<() => void>() }));
vi.mock('./transport-ui.ts', () => ({ updateTransport: vi.fn<() => void>() }));
vi.mock('./selection-actions-ui.ts', () => ({ updateSelectionActions: vi.fn<() => void>() }));
vi.mock('./part-actions-ui.ts', () => ({ updatePartActions: vi.fn<() => void>() }));
vi.mock('./history-ui.ts', () => ({ updateHistory: vi.fn<() => void>() }));
vi.mock('./precise-edit.ts', () => ({ updatePreciseEdit: vi.fn<() => void>() }));
vi.mock('./part-settings-ui.ts', () => ({ updatePartSettings: vi.fn<() => void>() }));
vi.mock('./connection-ui.ts', () => ({ updateConnectionControls: vi.fn<() => void>() }));
vi.mock('./link-picker.ts', () => ({ updateLinkPicker: vi.fn<() => void>() }));
vi.mock('./project-panels-loader.ts', () => ({ projectPanels: { update: vi.fn<() => void>() } }));
vi.mock('./replay-ui.ts', () => ({ updateReplayControls: vi.fn<() => void>() }));
const props = () => (vi.mocked(render).mock.calls.at(-1)![0] as VNode<ComponentProps<typeof ArrangePanel>>).props;

describe('Arrangement simulation availability', () => {
  it('cancels a live rotation and refreshes focus-preserving controls as soon as simulation saving starts', () => {
    const s = arrangeState(),
      before = structuredClone([...s.current.values()]),
      handle = rotationHandle(s)!;
    runClient(s).status = 'idle';
    updateRunAvailability(s);
    expect(updateMissionSelector).toHaveBeenCalledWith(s);
    expect(updateCampaignJump).toHaveBeenCalledWith(s);
    expect(updateLinkPicker).toHaveBeenCalledWith(s);
    expect(projectPanels.update).toHaveBeenCalledWith(s);
    expect(updateReplayControls).toHaveBeenCalledWith(s);
    const retained = props();
    beginRotationDrag(s, { clientX: handle.x, clientY: handle.y } as PointerEvent);
    moveRotationDrag(s, { x: handle.centre.x + handle.radius, y: handle.centre.y });
    runClient(s).status = 'saving';
    updateRunAvailability(s);
    expect(props().model).toMatchObject({ pending: true, rotate: false, align: false });
    expect(rotationDrags.has(s)).toBe(false);
    expect([...s.current.values()]).toEqual(before);
    retained.onAction({ t: 'rotate', angle: 1 });
    expect(s.send).not.toHaveBeenCalled();
    runClient(s).status = 'idle';
    updateRunAvailability(s);
    expect(props().model).toMatchObject({ pending: false, rotate: true, align: true });
    const count = vi.mocked(render).mock.calls.length;
    updateRunAvailability(s);
    expect(render).toHaveBeenCalledTimes(count);
  });
});
