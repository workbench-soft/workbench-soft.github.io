import { beforeEach, describe, expect, it, vi } from 'vitest';
import { performPartAction } from './part-actions-ui.ts';
import { duplicate, nudge, remove, rotate } from './actions.ts';
import { part } from '../shared/machine-puzzle-builder.ts';
import { EDIT_PROTOCOL } from '../shared/machine-edit-envelope.ts';
import type { EditorState } from './state.ts';

vi.mock('./actions.ts', () => ({
  place: vi.fn<() => void>(),
  duplicate: vi.fn<typeof duplicate>(),
  nudge: vi.fn<typeof nudge>(),
  remove: vi.fn<typeof remove>(),
  rotate: vi.fn<typeof rotate>(),
}));
const state = () =>
  ({
    design: { parts: [part('a', 'ball', 100, 100), part('b', 'beam', 200, 100)], links: [] },
    level: -1,
    selected: 'a',
    selectedIds: new Set(['a', 'b']),
    placement: null,
    connected: true,
    running: false,
    phase: 'edit',
    member: { role: 'editor' },
    revision: { rev: 3, editProtocol: EDIT_PROTOCOL, editCapabilities: ['translate-parts'] },
  }) as unknown as EditorState;

beforeEach(() => vi.clearAllMocks());
describe('Group action callbacks', () => {
  it('routes a group nudge once and blocks direct single-part mutations', () => {
    const s = state();
    performPartAction(s, 'left');
    expect(nudge).toHaveBeenCalledExactlyOnceWith(s, -10, 0);
    for (const action of ['rotate-left', 'rotate-right', 'duplicate', 'delete'] as const) performPartAction(s, action);
    expect(rotate).not.toHaveBeenCalled();
    expect(duplicate).not.toHaveBeenCalled();
    expect(remove).not.toHaveBeenCalled();
  });

  it('rechecks mode and current selection before a previously available action', () => {
    const s = state();
    s.phase = 'paused';
    performPartAction(s, 'up');
    expect(nudge).not.toHaveBeenCalled();
    s.selectedIds.delete('b');
    performPartAction(s, 'rotate-right');
    expect(rotate).not.toHaveBeenCalled();
    s.phase = 'edit';
    performPartAction(s, 'rotate-right');
    expect(rotate).toHaveBeenCalledExactlyOnceWith(s, 1);
    s.selectedIds.add('b');
    performPartAction(s, 'rotate-right');
    expect(rotate).toHaveBeenCalledOnce();
  });
});
