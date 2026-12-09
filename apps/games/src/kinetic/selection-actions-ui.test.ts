import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, type ComponentProps, type VNode } from 'preact';
import { updateSelectionActions } from './selection-actions-ui.ts';
import { SelectionActions } from '../components/kinetic/SelectionActions.tsx';
import { selectionActionState } from './selection-action-test-support.ts';
import { replaceSelection } from './selection-state.ts';
import { observeEditSettlement } from './edit-settlement.ts';
import { showSaveStatus } from './save-status-ui.ts';
import { changeClipboard } from './clipboard-state.ts';

vi.mock('preact', async (original) => ({
  ...(await original<typeof import('preact')>()),
  render: vi.fn<typeof render>(),
}));
vi.mock('./dom.ts', () => ({ el: (id: string) => (id === 'saved-groups-panel' ? null : {}) }));
vi.mock('./inspector.ts', () => ({ inspector: vi.fn<() => void>(), setTool: vi.fn<() => void>() }));
vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
vi.mock('./transport-ui.ts', () => ({ updateTransport: vi.fn<() => void>() }));
vi.mock('./history-ui.ts', () => ({ updateHistory: vi.fn<() => void>() }));
vi.mock('./placement-ui.ts', () => ({ updatePlacement: vi.fn<() => void>() }));
vi.mock('./edit-settlement.ts', () => ({ observeEditSettlement: vi.fn<() => () => void>(() => () => {}) }));
const props = () =>
  vi
    .mocked(render)
    .mock.calls.map(([tree]) => tree as VNode<ComponentProps<typeof SelectionActions>>)
    .findLast((tree) => tree.type === SelectionActions)!.props;
beforeEach(() => vi.clearAllMocks());

describe('Selection action island', () => {
  it('captures the rendered selection and refuses a retained button callback after it changes', () => {
    const s = selectionActionState();
    updateSelectionActions(s);
    const old = props();
    replaceSelection(s, ['c']);
    updateSelectionActions(s);
    const current = props();
    old.onAction('delete');
    expect(s.send).not.toHaveBeenCalled();
    current.onAction('delete');
    expect(s.send).toHaveBeenCalledExactlyOnceWith({ t: 'delete-parts', bases: [s.design.parts[2]] });
  });
  it('refreshes availability on storage transitions while retaining one settlement subscription', () => {
    const s = selectionActionState();
    updateSelectionActions(s);
    expect(props().model.delete).toBe(true);
    showSaveStatus(s, 'saving');
    expect(props().model).toMatchObject({ copy: true, delete: false, duplicate: false, paste: false });
    showSaveStatus(s, 'saved');
    changeClipboard(s, { text: 'selection text', open: true });
    expect(props().model.delete).toBe(true);
    expect(props().clipboard).toMatchObject({ text: 'selection text', open: true });
    expect(observeEditSettlement).toHaveBeenCalledOnce();
  });
  it('does not render again for unchanged status, text or final clipboard cleanup', () => {
    const s = selectionActionState();
    updateSelectionActions(s);
    const count = vi.mocked(render).mock.calls.length;
    updateSelectionActions(s);
    changeClipboard(s, { busy: false, text: '', open: false });
    expect(render).toHaveBeenCalledTimes(count);
    changeClipboard(s, { busy: true });
    expect(render).toHaveBeenCalledTimes(count + 1);
    changeClipboard(s, { busy: true });
    expect(render).toHaveBeenCalledTimes(count + 1);
    changeClipboard(s, { busy: false });
    changeClipboard(s, { busy: false });
    expect(render).toHaveBeenCalledTimes(count + 2);
  });
});
