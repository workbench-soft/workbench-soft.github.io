import { describe, expect, it } from 'vitest';
import { groupSelectionModel } from './group-selection-model.ts';
import { part } from '../shared/machine-puzzle-builder.ts';

const parts = [part('a', 'ball', 100, 100), part('b', 'beam', 200, 100), part('challenge-floor', 'beam', 300, 100)];
const state = { design: { parts, links: [] }, selected: 'a', selectedIds: new Set(['a', 'b']) };

describe('Inspector group selection summary', () => {
  it('shows count, primary and locked rows without making physical movement part of selection identity', () => {
    const model = groupSelectionModel(state);
    expect(model).toMatchObject({ count: 2, primary: '1. Brass ball', canSelectAll: false });
    expect(model.rows.map(({ id, checked, locked, primary }) => ({ id, checked, locked, primary }))).toEqual([
      { id: 'a', checked: true, locked: false, primary: true },
      { id: 'b', checked: true, locked: false, primary: false },
      { id: 'challenge-floor', checked: false, locked: true, primary: false },
    ]);
    expect(
      groupSelectionModel({ ...state, design: { parts: parts.map((p) => ({ ...p, x: p.x + 50 })), links: [] } }),
    ).toEqual(model);
  });

  it('handles single locked inspection, missing parts and empty rooms', () => {
    const locked = groupSelectionModel({ ...state, selected: 'challenge-floor', selectedIds: new Set() });
    expect(locked).toMatchObject({ count: 1, primary: '3. Platform (locked)', canSelectAll: true });
    expect(groupSelectionModel({ ...state, design: { parts: [], links: [] } })).toEqual({
      rows: [],
      count: 0,
      primary: '',
      canSelectAll: false,
    });
    expect(groupSelectionModel({ ...state, selected: '', selectedIds: new Set(['missing']) }).count).toBe(0);
  });
});
