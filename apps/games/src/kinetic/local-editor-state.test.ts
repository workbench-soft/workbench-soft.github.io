import { describe, expect, it, vi } from 'vitest';
import { groupState } from './group-test-support.ts';
import { applyLocalDraft } from './local-editor-state.ts';
import { newDraft } from './local-draft-record.ts';
import { levelBlueprint } from '../shared/machine-levels.ts';
import { cancelPointers } from './pointer-edit.ts';
import type { EditorState } from './state.ts';
vi.mock('./sound-local.ts', () => ({ applyLocalDraftSound: vi.fn<() => void>() }));
vi.mock('./pointer-edit.ts', () => ({ cancelPointers: vi.fn<(state: EditorState) => void>() }));

const draftFor = (design: ReturnType<typeof groupState>['design'], level = -1) =>
  newDraft({
    schemaVersion: 1,
    catalogVersion: 1,
    name: 'Local selection',
    savedAt: 1,
    level,
    design,
  });
describe('Local project canonical editor state', () => {
  it('preserves surviving group selection and clears a removed primary selection', () => {
    const state = groupState();
    state.signals = new Set(['a']);
    state.selectedLink = 'missing';
    const next = { parts: state.design.parts.slice(1), links: [] };
    applyLocalDraft(state, draftFor(next));
    expect(cancelPointers).toHaveBeenCalledWith(state);
    expect(state.selected).toBe('b');
    expect([...state.selectedIds]).toEqual(['b']);
    expect(state.current.size).toBe(2);
    expect(state.selectedLink).toBe('');
    expect(state.signals.size).toBe(0);
  });
  it('clears old mission selections and placement when restoring another mission', () => {
    const state = groupState();
    state.signals = new Set();
    state.placement = 'ball';
    applyLocalDraft(state, draftFor(levelBlueprint(0), 0));
    expect(state.selected).toBe('');
    expect(state.selectedIds.size).toBe(0);
    expect(state.placement).toBeNull();
    expect(state.design).toEqual(levelBlueprint(0));
    expect(state.revision?.editProtocol).toBe(0);
  });
});
