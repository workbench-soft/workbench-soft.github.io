import { describe, expect, it } from 'vitest';
import { partActionModel } from './part-action-model.ts';
import { part } from '../shared/machine-puzzle-builder.ts';
import { EDIT_PROTOCOL } from '../shared/machine-edit-envelope.ts';
import type { EditorState } from './state.ts';

const state: Parameters<typeof partActionModel>[0] = {
  design: { parts: [part('a', 'ball', 100, 100), part('b', 'beam', 200, 100)], links: [] },
  level: -1,
  selected: 'a',
  selectedIds: new Set(['a', 'b']),
  placement: null,
  connected: true,
  running: false,
  phase: 'edit',
  member: { role: 'editor' } as EditorState['member'],
  revision: { rev: 3, editProtocol: EDIT_PROTOCOL, editCapabilities: ['translate-parts'] },
};

describe('Group movement availability', () => {
  it('supports local project translation without a room identity or online edit protocol', () => {
    const local = { ...state, member: undefined, revision: { rev: 1, editProtocol: 0 }, localSend: () => true };
    expect(partActionModel(local).canMove).toBe(true);
    expect(partActionModel({ ...local, connected: false }).canMove).toBe(false);
    expect(partActionModel({ ...local, phase: 'paused' }).canMove).toBe(false);
    expect(partActionModel({ ...local, localSend: undefined }).canMove).toBe(false);
  });
  it('enables translation without exposing primary-part mutation actions', () => {
    expect(partActionModel(state)).toMatchObject({
      group: true,
      canMove: true,
      canChange: false,
      canDuplicate: false,
      x: '100',
    });
    expect(partActionModel({ ...state, selectedIds: new Set(['a']) })).toMatchObject({
      group: false,
      canMove: true,
      canChange: true,
      canDuplicate: true,
    });
  });

  it('requires an editable active connection and the advertised group command', () => {
    for (const change of [
      { connected: false },
      { running: true },
      { phase: 'paused' as const },
      { revision: undefined },
      { member: { role: 'viewer' } as EditorState['member'] },
      { revision: { rev: 3, editProtocol: EDIT_PROTOCOL, editCapabilities: [] } },
    ])
      expect(partActionModel({ ...state, ...change }).canMove).toBe(false);
    expect(partActionModel({ ...state, phase: 'paused' }).moveNote).toBe('Reset the simulation to move this group.');
    expect(partActionModel({ ...state, connected: false }).moveNote).toBe(
      'Reconnect to an editable room to move this group.',
    );
    expect(partActionModel({ ...state, revision: undefined }).moveNote).toBe(
      'Reconnect to an editable room to move this group.',
    );
    expect(partActionModel({ ...state, member: { role: 'viewer' } as EditorState['member'] }).moveNote).toBe(
      'View-only selection.',
    );
  });

  it('does not enable an editable subset when a selected part is missing or locked', () => {
    expect(partActionModel({ ...state, selectedIds: new Set(['a', 'missing']) }).canMove).toBe(false);
    const design = { parts: [...state.design.parts, part('challenge-floor', 'beam', 1, 1)], links: [] };
    expect(partActionModel({ ...state, design, selectedIds: new Set(['a', 'challenge-floor']) }).canMove).toBe(false);
  });
});
