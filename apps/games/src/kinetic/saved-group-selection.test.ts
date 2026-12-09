import { describe, expect, it } from 'vitest';
import type { Blueprint } from '../shared/machine.ts';
import { selectCanvasPart, selectGroupMember } from './saved-group-selection.ts';
import { replaceSelection, selectionIds } from './selection-state.ts';

const state = () => ({
  selected: '',
  selectedIds: new Set<string>(),
  design: { groups: [{ id: 'group', members: ['one', 'two'] }], parts: [], links: [] } satisfies Blueprint,
});

describe('Saved group selection', () => {
  it('selects a group from the canvas and keeps an explicit member editable across drags', () => {
    const s = state();
    selectCanvasPart(s, 'two', false);
    expect(selectionIds(s)).toEqual(['one', 'two']);
    expect(s.selected).toBe('two');
    selectCanvasPart(s, 'two', true);
    selectCanvasPart(s, 'two', false);
    expect(selectionIds(s)).toEqual(['two']);
    selectGroupMember(s, 'one');
    selectCanvasPart(s, 'one', false);
    expect(selectionIds(s)).toEqual(['one']);
    selectCanvasPart(s, 'outside', false);
    selectCanvasPart(s, 'one', false);
    expect(selectionIds(s)).toEqual(['one', 'two']);
  });

  it('keeps a temporary multi-selection when dragging one of its members', () => {
    const s = state();
    replaceSelection(s, ['one', 'outside']);
    selectCanvasPart(s, 'one', false);
    expect(selectionIds(s)).toEqual(['one', 'outside']);
  });
});
