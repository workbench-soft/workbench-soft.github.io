import { beforeEach, describe, expect, it, vi } from 'vitest';
import { groupSelectionActions, prepareSelectionChange } from './group-selection-ui.ts';
import { cancelPointers } from './pointer-edit.ts';
import { selectionIds } from './selection-state.ts';
import { part } from '../shared/machine-puzzle-builder.ts';
import type { EditorState } from './state.ts';

vi.mock('./pointer-edit.ts', () => ({ cancelPointers: vi.fn<typeof cancelPointers>() }));
const state = () =>
  ({
    selected: 'a',
    selectedIds: new Set(['a']),
    firstLink: 'a',
    design: {
      parts: [part('a', 'ball', 1, 1), part('b', 'beam', 2, 2), part('challenge-floor', 'beam', 3, 3)],
      links: [],
    },
  }) as unknown as EditorState;

beforeEach(() => vi.clearAllMocks());
describe('Inspector group selection changes', () => {
  it('cancels a gesture and connection before notifying a group change without collapsing the group', () => {
    const s = state();
    const onChange = vi.fn<() => void>(() => {
      expect(cancelPointers).toHaveBeenCalledWith(s);
      expect(s.firstLink).toBe('');
      expect(selectionIds(s)).toEqual(['a', 'b']);
    });
    groupSelectionActions(s, onChange).onToggle('b');
    expect(onChange).toHaveBeenCalledOnce();
    expect(s.selected).toBe('a');
  });

  it('selects all editable parts, clears selection and ignores locked or stale checkbox callbacks', () => {
    const s = state();
    const onChange = vi.fn<() => void>();
    const actions = groupSelectionActions(s, onChange);
    actions.onToggle('challenge-floor');
    actions.onToggle('removed');
    expect(onChange).not.toHaveBeenCalled();
    actions.onSelectAll();
    expect(selectionIds(s)).toEqual(['a', 'b']);
    actions.onClear();
    expect(selectionIds(s)).toEqual([]);
    expect(s.selected).toBe('');
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it('prepares a single-picker change without choosing a part or changing focus itself', () => {
    const s = state();
    prepareSelectionChange(s, false);
    expect(cancelPointers).toHaveBeenCalledWith(s);
    expect(s.firstLink).toBe('a');
    expect(s.selected).toBe('a');
  });
});
