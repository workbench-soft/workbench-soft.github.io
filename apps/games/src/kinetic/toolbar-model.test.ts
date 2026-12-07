import { describe, expect, it } from 'vitest';
import { toolbarModel } from './toolbar-model.ts';
import type { EditorState } from './state.ts';

const state = {
  tool: 'select',
  placement: null,
  orbit: false,
  connected: true,
  running: false,
  member: undefined,
  design: { parts: [], links: [] },
  level: -1,
  selected: '',
} satisfies Parameters<typeof toolbarModel>[0];

describe('Workbench toolbar model', () => {
  it('keeps placement separate from selection and reflects local camera mode', () => {
    expect(toolbarModel(state).select).toBe(true);
    expect(toolbarModel({ ...state, placement: 'ball' }).select).toBe(false);
    expect(toolbarModel({ ...state, tool: 'pan', orbit: true })).toMatchObject({ pan: true, orbit: true });
    expect(toolbarModel({ ...state, tool: 'link' }).link).toBe(true);
    expect(toolbarModel(state).quality).toBe('auto');
    expect(toolbarModel({ ...state, quality: 'low' }).quality).toBe('low');
  });

  it('does not allow linking while disconnected, running or viewing', () => {
    expect(toolbarModel(state).canLink).toBe(true);
    expect(toolbarModel({ ...state, connected: false }).canLink).toBe(false);
    expect(toolbarModel({ ...state, running: true }).canLink).toBe(false);
    expect(toolbarModel({ ...state, level: -2 }).canLink).toBe(false);
    const viewer = { role: 'viewer' } as EditorState['member'];
    expect(toolbarModel({ ...state, member: viewer }).canLink).toBe(false);
  });

  it('offers selection fitting for existing locked parts and viewers without edit permission', () => {
    const design = { parts: [{ id: 'challenge-ball', kind: 'ball' as const, x: 20, y: 30, a: 0 }], links: [] };
    const member = { role: 'viewer' } as EditorState['member'];
    expect(
      toolbarModel({ ...state, design, selected: 'challenge-ball', connected: false, member }).canFitSelection,
    ).toBe(true);
    expect(toolbarModel({ ...state, design, selected: 'removed' }).canFitSelection).toBe(false);
    expect(toolbarModel(state).canFitSelection).toBe(false);
  });
});
