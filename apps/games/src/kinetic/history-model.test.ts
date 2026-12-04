import { describe, expect, it } from 'vitest';
import { historyModel } from './history-model.ts';
import type { SaveStatus } from './save-status.ts';
import type { HistoryView } from '../shared/machine-history-command.ts';

const actorId = 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa';
const id = 'bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb';
const s: Parameters<typeof historyModel>[0] = {
  connected: true,
  phase: 'edit',
  member: { participantId: actorId, role: 'editor' },
  revision: { rev: 7, editProtocol: 1, editCapabilities: ['undo-redo'] },
};
const view: HistoryView = {
  actorId,
  undoCount: 2,
  redoCount: 1,
  undo: { id, label: 'Move 2 parts', canApply: true },
  redo: { id: actorId, label: 'Add gear', canApply: true },
};

describe('Undo and redo availability', () => {
  it('enables own saved history without requiring a selected part', () => {
    for (const status of ['saved', 'conflict', 'rejected'] as const) {
      expect(historyModel(s, status, view)).toMatchObject({
        undo: { enabled: true, id, label: 'Undo: Move 2 parts' },
        redo: { enabled: true, label: 'Redo: Add gear' },
        undoCount: 2,
        redoCount: 1,
      });
    }
  });

  it('blocks disconnected, absent/view-only membership, unsupported and non-edit phases', () => {
    for (const state of [
      { ...s, connected: false },
      { ...s, member: undefined },
      { ...s, member: { participantId: actorId, role: 'viewer' as const } },
      { ...s, revision: undefined },
      { ...s, revision: { rev: 7, editProtocol: 1 } },
      ...(['running', 'paused', 'victory', 'timeout'] as const).map((phase) => ({ ...s, phase })),
    ]) {
      const model = historyModel(state, 'saved', view);
      expect(model.undo.enabled).toBe(false);
      expect(model.redo.enabled).toBe(false);
      expect(model.status.length).toBeGreaterThan(10);
    }
    expect(historyModel({ ...s, phase: 'paused' }, 'saved', view).status).toContain('Reset');
  });

  it('waits for local storage and pending receipts instead of queuing another command', () => {
    const pending: (SaveStatus | undefined)[] = [
      undefined,
      'loading',
      'saving',
      'waiting',
      'offline',
      'error',
      'unsupported',
    ];
    for (const status of pending) {
      expect(historyModel(s, status, view).undo.enabled).toBe(false);
      expect(historyModel(s, status, view).redo.enabled).toBe(false);
    }
    expect(historyModel(s, 'saving', view).status).toContain('pending edit');
    expect(historyModel(s, 'saving', view).pending).toBe(true);
    expect(historyModel(s, 'waiting', view).pending).toBe(true);
    expect(historyModel(s, 'saved', view).pending).toBe(false);
    expect(historyModel(s, 'error', view).status).toContain('Reload');
  });

  it('distinguishes empty, changed and limit-blocked history without exposing another actor', () => {
    const empty = historyModel(s, 'saved', { actorId, undoCount: 0, redoCount: 0 });
    expect(empty.undo.reason).toContain('Nothing to undo');
    expect(empty.redo.reason).toContain('Nothing to redo');
    const changed = historyModel(s, 'saved', { ...view, undo: { ...view.undo!, canApply: false, reason: 'changed' } });
    expect(changed.undo).toMatchObject({ enabled: false, id });
    expect(changed.undo.reason).toContain('parts or connections changed');
    expect(changed.redo.enabled).toBe(true);
    const limits = historyModel(s, 'saved', { ...view, redo: { ...view.redo!, canApply: false, reason: 'limits' } });
    expect(limits.redo.reason).toContain('current scene limits');
    expect(historyModel(s, 'saved', { ...view, actorId: id }).undo).toMatchObject({ enabled: false, label: 'Undo' });
  });
});
