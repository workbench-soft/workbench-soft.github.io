import { describe, expect, it, vi } from 'vitest';
import { applyLocalDraftSound, applyLocalRunSound } from './sound-local.ts';
import { LocalRun } from './local-run.ts';
import { localRunProject } from './local-run-test-fixture.ts';
import type { SoundEffects } from './sound.ts';
import type { EditorState } from './state.ts';

function setup() {
  const sound = {
    needsEffects: true,
    sync: vi.fn<SoundEffects['sync']>(),
    frame: vi.fn<SoundEffects['frame']>(),
    effect: vi.fn<SoundEffects['effect']>(),
    victory: vi.fn<SoundEffects['victory']>(),
  };
  const state = {
    sound,
    connected: true,
    phase: 'edit',
    won: false,
    signals: new Set<string>(),
    level: -1,
    revision: { rev: 0, editProtocol: 0 },
  } as unknown as EditorState;
  return { sound, state, draft: localRunProject() };
}

describe('Local workshop audio uses actual simulation observations', () => {
  it('reports working fans and starts a switched motor only after the real switch event', () => {
    const { sound, state, draft } = setup();
    draft.backup.design.parts.push({ id: 'fan', kind: 'fan', x: 800, y: 100, a: 0 });
    const run = new LocalRun(draft);
    run.play();
    run.advance(100);
    state.signals = new Set(applyLocalRunSound(state, run));
    expect(sound.sync).toHaveBeenLastCalledWith(true, true);
    expect(sound.frame.mock.lastCall?.[0]?.loops).toEqual([expect.objectContaining({ id: 'fan', kind: 'fan' })]);
    expect(run.switch({ t: 'run-switch', id: 'switch', on: true, runId: run.runId, switchRevision: 0 })).toBe(true);
    run.advance(100);
    state.signals = new Set(applyLocalRunSound(state, run));
    expect(sound.frame.mock.lastCall?.[0]?.loops.map((loop) => loop.id).toSorted()).toEqual(['fan', 'wheel']);
    expect(sound.frame.mock.lastCall?.[2]).toBe(true);
    applyLocalRunSound(state, run);
    expect(sound.frame.mock.lastCall?.[2]).toBe(false);
    run.pause();
    applyLocalRunSound(state, run);
    expect(sound.sync).toHaveBeenLastCalledWith(true, false);
  });

  it('consumes fresh material collisions once, with the scalar compatibility observation', () => {
    const { sound, state, draft } = setup();
    const run = new LocalRun(draft);
    run.play();
    for (let frame = 0; frame < 15; frame++) run.advance(100);
    applyLocalRunSound(state, run);
    expect(sound.frame.mock.lastCall?.[0]?.impacts).toContainEqual(
      expect.objectContaining({ id: 'ball', material: 'metal' }),
    );
    expect(sound.frame.mock.lastCall?.[1]).toBeGreaterThan(0);
    applyLocalRunSound(state, run);
    expect(sound.frame.mock.lastCall?.[0]?.impacts).toEqual([]);
    expect(sound.frame.mock.lastCall?.[1]).toBe(0);
  });

  it('stops scene audio for committed edits and reset without replaying an edit cue', () => {
    const { sound, state, draft } = setup();
    applyLocalDraftSound(state, draft);
    expect(sound.effect).not.toHaveBeenCalled();
    draft.revision++;
    applyLocalDraftSound(state, draft);
    expect(sound.sync).toHaveBeenLastCalledWith(true, false);
    expect(sound.effect).toHaveBeenCalledExactlyOnceWith('click');
    state.revision!.rev = draft.revision;
    applyLocalDraftSound(state, draft);
    state.phase = 'running';
    draft.revision++;
    applyLocalDraftSound(state, draft);
    expect(sound.effect).toHaveBeenCalledOnce();
    state.phase = 'edit';
    state.level = 0;
    state.connected = false;
    applyLocalDraftSound(state, draft);
    expect(sound.sync).toHaveBeenLastCalledWith(false, false);
    expect(sound.effect).toHaveBeenCalledOnce();
  });
});
