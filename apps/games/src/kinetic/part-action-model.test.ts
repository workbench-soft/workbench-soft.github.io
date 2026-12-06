import { describe, expect, it } from 'vitest';
import { partActionModel } from './part-action-model.ts';
import type { EditorState } from './state.ts';

const state: Parameters<typeof partActionModel>[0] = {
  design: { parts: [{ id: 'part', kind: 'hamster', x: 12.5, y: 24, a: Math.PI / 2 }], links: [] },
  level: -1,
  selected: 'part',
  placement: 'hamster',
  connected: true,
  running: false,
  phase: 'edit',
  member: { participantId: 'builder', role: 'editor' },
  revision: { editProtocol: 1, rev: 0 },
};

describe('Inspector part actions', () => {
  it('shows selected position and enables sandbox editing', () => {
    expect(partActionModel(state, 'saved')).toMatchObject({
      canPlace: true,
      canChange: true,
      canDuplicate: true,
      x: '13',
      y: '24',
      angle: '90°',
    });
  });

  it('guards missing selection, exhausted inventory and viewer access', () => {
    expect(partActionModel({ ...state, selected: '' }).canChange).toBe(false);
    expect(partActionModel({ ...state, level: -2 })).toMatchObject({ canPlace: false, canDuplicate: false });
    expect(partActionModel({ ...state, running: true }).canChange).toBe(false);
    expect(partActionModel({ ...state, connected: false }).canPlace).toBe(false);
    const viewer = { role: 'viewer' } as EditorState['member'];
    expect(partActionModel({ ...state, member: viewer })).toMatchObject({
      canPlace: false,
      canChange: false,
      canDuplicate: false,
    });
  });
});
