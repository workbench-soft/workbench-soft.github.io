import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, type ComponentProps, type VNode } from 'preact';
import { updatePlacement } from './placement-ui.ts';
import { PlacementPanel } from '../components/kinetic/PlacementPanel.tsx';
import { placementState } from './placement-test-support.ts';
import { armPlacement, placementDraft } from './placement-draft.ts';
import { observeEditSettlement } from './edit-settlement.ts';
import { rememberSaveStatus } from './save-status-state.ts';
import { updateFeedback } from './feedback-ui.ts';
import { setTool } from './inspector.ts';
import { closeCompactPanels } from './panel-ui.ts';

vi.mock('preact', async (original) => ({
  ...(await original<typeof import('preact')>()),
  render: vi.fn<typeof render>(),
}));
vi.mock('./dom.ts', () => ({ el: () => ({}) }));
vi.mock('./inspector.ts', () => ({ inspector: vi.fn<() => void>(), setTool: vi.fn<() => void>() }));
vi.mock('./panel-ui.ts', () => ({ closeCompactPanels: vi.fn<(focusCanvas?: boolean) => void>() }));
vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
vi.mock('./edit-settlement.ts', () => ({ observeEditSettlement: vi.fn<() => () => void>(() => () => {}) }));
vi.mock('./visible-scene-centre.ts', () => ({ visibleSceneCentre: () => ({ x: 480, y: 220 }) }));
const props = () => (vi.mocked(render).mock.calls.at(-1)![0] as VNode<ComponentProps<typeof PlacementPanel>>).props;
beforeEach(() => vi.clearAllMocks());

describe('Placement Preact island', () => {
  it('retains native input while reporting invalid text and refreshing storage readiness', () => {
    const s = placementState();
    updatePlacement(s);
    props().onAngle('-');
    expect(props().model).toMatchObject({ text: '-', canPlace: false, state: 'invalid' });
    expect(props().model.error).toContain('decimal angle');
    props().onAngle('12,5');
    expect(props().model).toMatchObject({ text: '12,5', canPlace: true, angle: '12.5°' });
    rememberSaveStatus(s, 'saving');
    updatePlacement(s);
    expect(props().model).toMatchObject({ text: '12,5', canPlace: false });
    expect(props().model.status).toContain('pending edit');
    expect(observeEditSettlement).toHaveBeenCalledOnce();
  });
  it('refuses a retained angle or Place handler after a kind switch and return', () => {
    const s = placementState();
    updatePlacement(s);
    const stale = props();
    armPlacement(s, 'ball');
    armPlacement(s, 'ramp');
    updatePlacement(s);
    stale.onAngle('90');
    stale.onPlace();
    expect(placementDraft(s).angle).toBe(0.3);
    expect(s.send).not.toHaveBeenCalled();
    expect(updateFeedback).toHaveBeenCalledWith('notice', expect.stringContaining('Placement changed'));
    props().onPlace();
    expect(s.send).toHaveBeenCalledOnce();
  });
  it('avoids DOM renders for pointer coordinates until the semantic validity changes', () => {
    const s = placementState();
    s.ghost = { x: 100, y: 100 };
    updatePlacement(s);
    const count = vi.mocked(render).mock.calls.length;
    for (let x = 101; x < 201; x++) {
      s.ghost = { x, y: 100 };
      updatePlacement(s);
    }
    expect(render).toHaveBeenCalledTimes(count);
    s.ghost = { x: 9000, y: 100 };
    updatePlacement(s);
    expect(render).toHaveBeenCalledTimes(count + 1);
    expect(props().model.status).toContain('bounds');
    updatePlacement(s);
    expect(render).toHaveBeenCalledTimes(count + 1);
  });
  it('returns valid cancellation to the board without letting a retained handler move focus', () => {
    const s = placementState();
    updatePlacement(s);
    const stale = props();
    armPlacement(s, 'ball');
    updatePlacement(s);
    stale.onCancel();
    expect(setTool).not.toHaveBeenCalled();
    expect(closeCompactPanels).not.toHaveBeenCalled();
    expect(s.board.focus).not.toHaveBeenCalled();
    props().onCancel();
    expect(setTool).toHaveBeenCalledWith(s, 'select');
    expect(closeCompactPanels).toHaveBeenCalledExactlyOnceWith(true);
    expect(s.board.focus).toHaveBeenCalledExactlyOnceWith({ preventScroll: true });
  });
});
