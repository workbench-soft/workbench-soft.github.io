import { describe, expect, it } from 'vitest';
import { actionState } from './group-actions-test-support.ts';
import { partActionModel } from './part-action-model.ts';

describe('Local group action readiness', () => {
  it('uses the local sender without requiring online membership or capabilities', () => {
    const s = actionState();
    s.localSend = () => true;
    s.member = undefined;
    s.revision = { rev: 0, editProtocol: 0 };
    for (const status of ['local-saved', 'local-conflict-saved'] as const)
      expect(partActionModel(s, status)).toMatchObject({ canDuplicate: true, canDelete: true, canChange: false });
    for (const status of [
      undefined,
      'saved',
      'local-saving',
      'local-error',
      'local-conflict',
      'local-unavailable',
      'local-run-error',
    ] as const)
      expect(partActionModel(s, status)).toMatchObject({ canDuplicate: false, canDelete: false });
    expect(partActionModel(s, 'local-saving').duplicateNote).toContain('finish saving');
    expect(partActionModel(s, 'local-error').deleteNote).toContain('Recover or reopen');
    s.phase = 'paused';
    expect(partActionModel(s, 'local-saved').duplicateNote).toContain('Reset');
    s.phase = 'edit';
    s.connected = false;
    expect(partActionModel(s, 'local-saved').deleteNote).toContain('not ready');
    s.connected = true;
    s.localSend = undefined;
    expect(partActionModel(s, 'local-saved').canDelete).toBe(false);
  });
});
