import { describe, expect, it, vi } from 'vitest';
import { extractFragment, remapFragment } from '../shared/machine-fragment.ts';
import { applyInsertFragment } from '../shared/machine-fragment-apply.ts';
import { rememberSelectionAction, settleSelectionAction } from './selection-action-confirmation.ts';
import { selectionActionState } from './selection-action-test-support.ts';
import { selectionIds, replaceSelection } from './selection-state.ts';
import { readClipboard } from './clipboard-state.ts';
import type { EditorState } from './state.ts';
import type { InsertFragment } from '../shared/machine-fragment-command.ts';

vi.mock('./inspector.ts', () => ({ inspector: vi.fn<() => void>() }));
vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
function pending(s: EditorState): InsertFragment {
  const source = extractFragment(s.design, selectionIds(s))!.fragment;
  const edit: InsertFragment = { t: 'insert-fragment', fragment: remapFragment(source, 24, 24)! };
  rememberSelectionAction(s, edit, 'duplicate', 1);
  return edit;
}

describe('Confirmed inserted selection', () => {
  it('adopts exact inserted IDs only after the persisted outcome and covering design are confirmed', () => {
    const s = selectionActionState();
    const edit = pending(s);
    expect(selectionIds(s)).toEqual(['a', 'b']);
    expect(applyInsertFragment(s.design, s.level, edit)).toBe(true);
    expect(selectionIds(s)).toEqual(['a', 'b']);
    settleSelectionAction(s, structuredClone(edit), true);
    expect(selectionIds(s)).toEqual(edit.fragment.parts.map((part) => part.id));
    expect(readClipboard(s).message).toContain('Duplicated 2 parts');
    expect(readClipboard(s).message).toContain('1 connection to other parts omitted');
  });
  it('preserves a changed selection, including a select-away/select-back cycle', () => {
    const s = selectionActionState();
    const edit = pending(s);
    applyInsertFragment(s.design, s.level, edit);
    replaceSelection(s, ['c']);
    replaceSelection(s, ['a', 'b']);
    settleSelectionAction(s, edit, true);
    expect(selectionIds(s)).toEqual(['a', 'b']);
  });
  it('refuses mismatched objects, author, mission and rejected outcomes', () => {
    const changes = [
      (s: EditorState, edit: InsertFragment) => {
        s.design.parts.find((part) => part.id === edit.fragment.parts[0].id)!.x++;
      },
      (s: EditorState) => {
        s.member!.participantId = 'other';
      },
      (s: EditorState) => {
        s.level = 0;
      },
    ];
    for (const change of changes) {
      const s = selectionActionState();
      const edit = pending(s);
      applyInsertFragment(s.design, s.level, edit);
      change(s, edit);
      settleSelectionAction(s, edit, true);
      expect(selectionIds(s)).toEqual(['a', 'b']);
    }
    const s = selectionActionState();
    settleSelectionAction(s, pending(s), false);
    expect(selectionIds(s)).toEqual(['a', 'b']);
    expect(readClipboard(s).message).toContain('not applied');
  });
  it('ignores another edit outcome without consuming the intended confirmation', () => {
    const s = selectionActionState();
    const edit = pending(s);
    settleSelectionAction(s, { t: 'delete-parts', bases: [s.design.parts[2]] }, false);
    applyInsertFragment(s.design, s.level, edit);
    settleSelectionAction(s, edit, true);
    expect(selectionIds(s)).toEqual(edit.fragment.parts.map((part) => part.id));
  });
});
