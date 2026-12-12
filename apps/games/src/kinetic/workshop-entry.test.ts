import { describe, expect, it } from 'vitest';
import { chooseLevel } from './actions.ts';
import { selectionActionState } from './selection-action-test-support.ts';

describe('Free workshop entry', () => {
  it('refuses to replace a mission with sandbox even from a stale editor callback', () => {
    const state = selectionActionState();
    state.level = 0;
    const before = structuredClone(state.design);
    expect(chooseLevel(state, -1)).toBe(false);
    expect(state.send).not.toHaveBeenCalled();
    expect(state.design).toEqual(before);
    expect(state.level).toBe(0);
  });
});
