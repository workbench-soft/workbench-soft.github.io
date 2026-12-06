import { describe, expect, it } from 'vitest';
import { applyHistoryView, parseHistoryView, readHistoryView } from './history-state.ts';
import type { EditorState } from './state.ts';

const actorId = 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa';
const id = 'bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb';
const head = { id, label: 'Move 2 parts', canApply: true };
const view = { actorId, undoCount: 1, redoCount: 0, undo: head };

describe('Personal history snapshot boundary', () => {
  it('copies a bounded own-author summary and retains a blocked head with its reason', () => {
    const parsed = parseHistoryView({ ...view, extra: true }, actorId);
    expect(parsed).toEqual(view);
    expect(parsed?.undo).not.toBe(head);
    expect(
      parseHistoryView({ ...view, undo: { ...head, canApply: false, reason: 'changed' } }, actorId)?.undo,
    ).toMatchObject({ canApply: false, reason: 'changed' });
    expect(parseHistoryView({ actorId, undoCount: 0, redoCount: 0 }, actorId)).toBeDefined();
  });

  it('refuses mismatched identity, invalid counts and inconsistent or malformed heads', () => {
    for (const value of [
      null,
      [],
      {},
      { ...view, actorId: id },
      ...[-1, 0.5, 129, NaN, '1'].map((undoCount) => ({ ...view, undoCount })),
      { ...view, undoCount: 0 },
      { ...view, undo: undefined },
      { ...view, redoCount: 1 },
      ...[
        { ...head, id: 'not-an-id' },
        { ...head, label: '' },
        { ...head, label: ' '.repeat(5) },
        { ...head, label: 'x'.repeat(81) },
        { ...head, canApply: 'true' },
        { ...head, reason: 'changed' },
        { ...head, canApply: false, reason: 'other' },
      ].map((undo) => ({ ...view, undo })),
    ])
      expect(parseHistoryView(value, actorId)).toBeUndefined();
    expect(parseHistoryView(view)).toBeUndefined();
  });

  it('clears absent or invalid snapshots and hides a previously stored author after membership changes', () => {
    const s = { member: { participantId: actorId, role: 'editor' } } as EditorState;
    applyHistoryView(s, view);
    expect(readHistoryView(s)).toEqual(view);
    s.member = { participantId: id, role: 'editor' };
    expect(readHistoryView(s)).toBeUndefined();
    s.member = { participantId: actorId, role: 'editor' };
    applyHistoryView(s, undefined);
    expect(readHistoryView(s)).toBeUndefined();
    applyHistoryView(s, view);
    applyHistoryView(s, { ...view, undoCount: 999 });
    expect(readHistoryView(s)).toBeUndefined();
  });
});
