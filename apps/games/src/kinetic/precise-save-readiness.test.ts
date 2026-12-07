import { describe, expect, it, vi } from 'vitest';
import type { EditorState } from './state.ts';
import type { Part } from '../shared/machine.ts';
import type { SaveStatus } from './save-status.ts';
import { poseSnapshot } from './precise-model.ts';
import { applyPrecisePose } from './precise-submit.ts';

const part: Part = { id: 'ball', kind: 'ball', x: 10, y: 20, a: 0 };
const pose = poseSnapshot(part);
function fixture(local = false) {
  return {
    connected: true,
    running: false,
    phase: 'edit' as const,
    design: { parts: [part], links: [] },
    selected: part.id,
    selectedIds: new Set([part.id]),
    member: local ? undefined : ({ role: 'editor', participantId: 'editor' } as EditorState['member']),
    localSend: local ? vi.fn<(value: object) => boolean>() : undefined,
    send: vi.fn<(value: object) => boolean>().mockReturnValue(true),
  };
}

describe('Precise edit save readiness', () => {
  it.each([undefined, 'loading', 'saving', 'waiting', 'unsupported', 'error'] as const)(
    'blocks an authenticated room edit while save status is %s',
    (status) => {
      const state = fixture();
      expect(applyPrecisePose(state, pose.key, ['12', '20', '0'], [true, false, false], 'en', status)).toMatch(
        /Wait for|Recover or reconnect/,
      );
      expect(state.send).not.toHaveBeenCalled();
    },
  );
  it.each(['saved', 'conflict', 'rejected'] as const)('allows a new room edit after %s', (status) => {
    const state = fixture();
    expect(applyPrecisePose(state, pose.key, ['12', '20', '0'], [true, false, false], 'en', status)).toBe(
      'Position change sent.',
    );
    expect(state.send).toHaveBeenCalledExactlyOnceWith({ t: 'edit', base: part, part: { ...part, x: 12 } });
  });
  it.each(['local-saving', 'local-conflict', 'local-error', 'local-unavailable', 'local-run-error'] as SaveStatus[])(
    'blocks a local edit while %s',
    (status) => {
      const state = fixture(true);
      expect(applyPrecisePose(state, pose.key, ['12', '20', '0'], [true, false, false], 'ru', status)).toMatch(
        /Дождитесь|Восстановите/,
      );
      expect(state.send).not.toHaveBeenCalled();
    },
  );
  it.each(['local-saved', 'local-conflict-saved'] as const)('allows local edit after %s', (status) => {
    const state = fixture(true);
    expect(applyPrecisePose(state, pose.key, ['12', '20', '0'], [true, false, false], 'en', status)).toBe(
      'Position change sent.',
    );
    expect(state.send).toHaveBeenCalledOnce();
  });
});
