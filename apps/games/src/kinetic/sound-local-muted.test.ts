import { describe, expect, it, vi } from 'vitest';
import { applyLocalRunSound } from './sound-local.ts';
import { LocalRun } from './local-run.ts';
import { localRunProject } from './local-run-test-fixture.ts';
import * as frames from '../shared/machine-sound-frame.ts';
import type { SoundEffects } from './sound.ts';
import type { EditorState } from './state.ts';

describe('Muted local audio cost and event freshness', () => {
  it('skips device selection but drains collisions before the channel becomes audible', () => {
    const selector = vi.spyOn(frames, 'machineSoundFrame');
    const sound = {
      needsEffects: false,
      sync: vi.fn<SoundEffects['sync']>(),
      frame: vi.fn<SoundEffects['frame']>(),
      victory: vi.fn<SoundEffects['victory']>(),
    };
    const state = {
      sound,
      connected: true,
      phase: 'running',
      won: false,
      signals: new Set(),
    } as unknown as EditorState;
    const draft = localRunProject();
    draft.backup.design.parts.push({ id: 'fan', kind: 'fan', x: 800, y: 100, a: 0 });
    const run = new LocalRun(draft);
    run.play();
    for (let frame = 0; frame < 15; frame++) run.advance(100);
    applyLocalRunSound(state, run);
    expect(selector).not.toHaveBeenCalled();
    expect(sound.frame).toHaveBeenLastCalledWith(undefined);
    sound.needsEffects = true;
    applyLocalRunSound(state, run);
    expect(selector).toHaveBeenCalledOnce();
    expect(sound.frame.mock.lastCall?.[0]?.impacts).toEqual([]);
    expect(sound.frame.mock.lastCall?.[1]).toBe(0);
    expect(sound.frame.mock.lastCall?.[0]?.loops.some((loop) => loop.id === 'fan')).toBe(true);
    selector.mockRestore();
  });
});
