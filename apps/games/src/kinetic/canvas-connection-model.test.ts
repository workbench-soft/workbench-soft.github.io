import { describe, expect, it } from 'vitest';
import { canvasConnectionModel } from './canvas-connection-model.ts';
import { groupState } from './group-test-support.ts';
import { selectOnly } from './selection-state.ts';

function state() {
  const s = groupState();
  selectOnly(s, 'a');
  s.placement = null;
  return s;
}

describe('Canvas connection handoff', () => {
  it('keeps the original source even while a different destination is selected', () => {
    const s = state();
    expect(canvasConnectionModel(s, 'saved')).toEqual({
      visible: true,
      sourceId: 'a',
      started: false,
      reason: '',
    });
    s.firstLink = 'a';
    selectOnly(s, 'b');
    expect(canvasConnectionModel(s, 'saved')).toMatchObject({ sourceId: 'a', started: true });
    s.design.parts = s.design.parts.filter((part) => part.id !== 'a');
    expect(canvasConnectionModel(s, 'saved')).toMatchObject({ sourceId: 'b', started: false });
  });

  it('respects save, role and placement guards', () => {
    const s = state();
    expect(canvasConnectionModel(s, 'saving').reason).toContain('pending edit');
    s.member!.role = 'viewer';
    expect(canvasConnectionModel(s, 'saved').reason).toContain('View-only');
    s.placement = 'ball';
    expect(canvasConnectionModel(s, 'saved').visible).toBe(false);
    s.placement = null;
    s.selectedIds.add('b');
    expect(canvasConnectionModel(s, 'saved').visible).toBe(false);
  });
});
