import { describe, expect, it } from 'vitest';
import {
  isSelected,
  reconcileSelection,
  replaceSelection,
  selectionCount,
  selectionIds,
  selectOnly,
  toggleSelection,
} from './selection-state.ts';

const state = () => ({ selected: '', selectedIds: new Set<string>() });

describe('Local group membership and primary selection', () => {
  it('toggles without duplicates and picks a surviving primary', () => {
    const s = state();
    selectOnly(s, 'a');
    toggleSelection(s, 'b');
    toggleSelection(s, 'c');
    expect(selectionIds(s)).toEqual(['a', 'b', 'c']);
    expect(s.selected).toBe('a');
    toggleSelection(s, 'a');
    expect(s.selected).toBe('b');
    expect(selectionCount(s)).toBe(2);
    expect(isSelected(s, 'c')).toBe(true);
    replaceSelection(s, ['b', 'c', 'b'], 'c');
    expect(s.selected).toBe('c');
    expect(selectionCount(s)).toBe(2);
    selectOnly(s, 'b');
    expect(selectionIds(s)).toEqual(['b']);
  });

  it('inspects locked fixtures alone and excludes them when adding editable parts', () => {
    const s = state();
    replaceSelection(s, ['a', 'b']);
    toggleSelection(s, 'challenge-floor');
    expect(selectionIds(s)).toEqual(['challenge-floor']);
    toggleSelection(s, 'a');
    expect(selectionIds(s)).toEqual(['a']);
  });

  it('drops deleted IDs without reviving stale membership after a single selection change', () => {
    const s = state();
    replaceSelection(s, ['a', 'b', 'c']);
    reconcileSelection(s, ['b', 'c', 'd']);
    expect(selectionIds(s)).toEqual(['b', 'c']);
    expect(s.selected).toBe('b');
    s.selected = 'd';
    expect(selectionIds(s)).toEqual(['d']);
    expect(isSelected(s, 'c')).toBe(false);
    reconcileSelection(s, []);
    expect(selectionCount(s)).toBe(0);
    expect(s.selectedIds.size).toBe(0);
  });
});
