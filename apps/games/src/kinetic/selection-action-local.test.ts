import { describe, expect, it, vi } from 'vitest';
import { performSelectionAction } from './selection-actions.ts';
import { settleSelectionAction } from './selection-action-confirmation.ts';
import { selectionActionContext, selectionUnchanged } from './selection-action-context.ts';
import { selectionActionState } from './selection-action-test-support.ts';
import { rememberSaveStatus } from './save-status-state.ts';
import { selectionIds } from './selection-state.ts';
import { readClipboard } from './clipboard-state.ts';
import { setLocalController } from './local-edit-session.ts';
import { applyInsertFragment } from '../shared/machine-fragment-apply.ts';
import type { InsertFragment } from '../shared/machine-fragment-command.ts';
import type { LocalDraftController } from './local-editor-controller.ts';
import { insertSelection } from './fragment-placement.ts';
import { extractFragment } from '../shared/machine-fragment.ts';

vi.mock('./inspector.ts', () => ({ inspector: vi.fn<() => void>(), setTool: vi.fn<() => void>() }));
vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
const controller = (id: string) => ({ draft: { id } }) as LocalDraftController;
function local() {
  const s = selectionActionState();
  s.localSend = () => true;
  s.member = undefined;
  s.revision = { rev: 3, editProtocol: 0 };
  setLocalController(s, controller('project-one'));
  rememberSaveStatus(s, 'local-saved');
  return s;
}

describe('Local selection edit integration', () => {
  it('uses the same atomic payload and adopts IDs only on the local saved outcome', async () => {
    const s = local();
    expect(insertSelection(s, extractFragment(s.design, ['a', 'b'])!.fragment, 24, 24, 'paste', 0)).toBe(true);
    const edit = vi.mocked(s.send).mock.calls[0][0] as InsertFragment;
    expect(selectionIds(s)).toEqual(['a', 'b']);
    applyInsertFragment(s.design, s.level, edit);
    settleSelectionAction(s, edit, true);
    expect(selectionIds(s)).toEqual(edit.fragment.parts.map((part) => part.id));
    expect(readClipboard(s).message).toContain('Saved on this device');
  });
  it('scopes asynchronous work and selection confirmation to the local project ID', async () => {
    const s = local();
    const context = selectionActionContext(s);
    insertSelection(s, extractFragment(s.design, ['a', 'b'])!.fragment, 24, 24, 'paste', 0);
    const edit = vi.mocked(s.send).mock.calls[0][0] as InsertFragment;
    applyInsertFragment(s.design, s.level, edit);
    setLocalController(s, controller('project-two'));
    expect(selectionUnchanged(s, context)).toBe(false);
    settleSelectionAction(s, edit, true);
    expect(selectionIds(s)).toEqual(['a', 'b']);
  });
  it('does not bypass pending local saving or recovery errors', async () => {
    const s = local();
    for (const status of ['local-saving', 'local-error'] as const) {
      rememberSaveStatus(s, status);
      expect(await performSelectionAction(s, 'delete')).toBe(false);
    }
    expect(s.send).not.toHaveBeenCalled();
  });
});
