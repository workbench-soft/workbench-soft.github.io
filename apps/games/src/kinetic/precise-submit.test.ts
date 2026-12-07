import { describe, expect, it, vi } from 'vitest';
import type { Part } from '../shared/machine.ts';
import { poseSnapshot } from './precise-model.ts';
import { applyPrecisePose } from './precise-submit.ts';
import type { EditorState } from './state.ts';

const part: Part = { id: 'ball', kind: 'ball', x: 10, y: 20.000001, a: 0.3 };
const snapshot = poseSnapshot(part);

function fixture() {
  return {
    connected: true,
    running: false,
    phase: 'edit' as const,
    design: { parts: [part], links: [] },
    selected: part.id,
    selectedIds: new Set([part.id]),
    member: undefined as EditorState['member'],
    send: vi.fn<(value: object) => boolean>().mockReturnValue(true),
  };
}

describe('Precise pose submission', () => {
  it('preserves exact untouched coordinates and avoids sending an empty edit', () => {
    const state = fixture();
    expect(applyPrecisePose(state, snapshot.key, snapshot.values, [false, false, false], 'en')).toBe(
      'Position has not changed.',
    );
    expect(state.send).not.toHaveBeenCalled();
  });

  it('treats equivalent decimal representations as no change', () => {
    const state = fixture();
    expect(applyPrecisePose(state, snapshot.key, ['10,0', '20', '17.189'], [true, false, false], 'ru')).toBe(
      'Положение не изменилось.',
    );
    expect(state.send).not.toHaveBeenCalled();
  });

  it('sends exactly one real edit with the original authoritative base', () => {
    const state = fixture();
    expect(applyPrecisePose(state, snapshot.key, ['10,25', '20', '17.189'], [true, false, false], 'en')).toBe(
      'Position change sent.',
    );
    expect(state.send).toHaveBeenCalledExactlyOnceWith({ t: 'edit', base: part, part: { ...part, x: 10.25 } });
  });

  it('retains blocked, stale and invalid validation before treating an edit as unchanged', () => {
    const state = fixture();
    const changes = [true, false, false] as const;
    expect(applyPrecisePose({ ...state, connected: false }, snapshot.key, snapshot.values, [...changes], 'en')).toBe(
      'Position cannot be edited right now.',
    );
    expect(applyPrecisePose(state, 'stale', snapshot.values, [...changes], 'en')).toContain('Position changed.');
    expect(applyPrecisePose(state, snapshot.key, ['1,2.3', '20', '17.189'], [...changes], 'en')).toContain(
      'Enter finite coordinates',
    );
    expect(state.send).not.toHaveBeenCalled();
  });
});
