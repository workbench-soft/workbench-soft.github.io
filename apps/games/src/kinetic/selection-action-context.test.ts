import { describe, expect, it } from 'vitest';
import { selectionActionContext, selectionUnchanged } from './selection-action-context.ts';
import { replaceSelection, selectionVersion } from './selection-state.ts';
import type { EditorState } from './state.ts';

const state = () =>
  ({
    room: 'workshop',
    member: { participantId: 'actor', role: 'editor' },
    connected: true,
    level: -1,
    phase: 'edit',
    revision: { rev: 1 },
    selected: 'a',
    selectedIds: new Set(['a']),
    width: 400,
    height: 500,
    scale: 1,
    ox: 0,
    oy: 0,
    orbit: false,
    yaw: 0,
    pitch: 0,
  }) as unknown as EditorState;

describe('Selection action context', () => {
  it('invalidates a captured action even when the user selects away and back', () => {
    const s = state();
    const context = selectionActionContext(s);
    replaceSelection(s, ['b']);
    replaceSelection(s, ['a']);
    expect(selectionUnchanged(s, context)).toBe(false);
    expect(selectionVersion(s)).toBe(2);
    const current = selectionActionContext(s);
    replaceSelection(s, ['a']);
    expect(selectionUnchanged(s, current)).toBe(true);
  });

  it('invalidates async clipboard work when room, membership, revision or phase changes', () => {
    for (const change of [
      (s: EditorState) => {
        s.revision!.rev++;
      },
      (s: EditorState) => {
        s.member!.participantId = 'other';
      },
      (s: EditorState) => {
        s.level = 2;
      },
      (s: EditorState) => {
        s.phase = 'paused';
      },
      (s: EditorState) => {
        s.connected = false;
      },
    ]) {
      const s = state();
      const context = selectionActionContext(s);
      change(s);
      expect(selectionUnchanged(s, context)).toBe(false);
    }
  });

  it('also captures the view for async paste without making Copy depend on camera movement', () => {
    const s = state();
    const copy = selectionActionContext(s);
    const paste = selectionActionContext(s, true);
    s.ox += 20;
    expect(selectionUnchanged(s, copy)).toBe(true);
    expect(selectionUnchanged(s, paste, true)).toBe(false);
  });
  it('detects socket replacement and an observed phase change even when the visible state returns', () => {
    const s = state();
    s.socket = {} as WebSocket;
    const context = selectionActionContext(s);
    s.socket = {} as WebSocket;
    expect(selectionUnchanged(s, context)).toBe(false);
    const replacement = selectionActionContext(s);
    s.phase = 'paused';
    selectionActionContext(s);
    s.phase = 'edit';
    expect(selectionUnchanged(s, replacement)).toBe(false);
  });
});
