import { describe, expect, it, vi } from 'vitest';
import { applySoundState } from './sound-state.ts';
import type { SoundEffects } from './sound.ts';
import type { EditorState } from './state.ts';
import type { Incoming } from './protocol.ts';

describe('Sound observes committed room state', () => {
  it('plays one committed edit cue and suppresses snapshot/reconnect duplicates', () => {
    const sound = {
      sync: vi.fn<SoundEffects['sync']>(),
      effect: vi.fn<SoundEffects['effect']>(),
      victory: vi.fn<SoundEffects['victory']>(),
    };
    const s = { connected: false, level: -1, phase: 'edit', won: false, sound } as unknown as EditorState;
    const message = { t: 'state', running: false, won: false, level: -1, rev: 1, phase: 'edit' } as Extract<
      Incoming,
      { t: 'state' }
    >;
    applySoundState(s, message);
    s.connected = true;
    applySoundState(s, message);
    expect(sound.effect).not.toHaveBeenCalled();
    applySoundState(s, { ...message, rev: 2 });
    applySoundState(s, { ...message, rev: 2 });
    expect(sound.effect).toHaveBeenCalledExactlyOnceWith('click');
    s.connected = false;
    applySoundState(s, { ...message, rev: 3, won: true });
    expect(sound.victory).not.toHaveBeenCalled();
  });

  it('stops loops before playing a new victory and suppresses level-change success', () => {
    const order: string[] = [];
    const sound = {
      sync: vi.fn<SoundEffects['sync']>(() => {
        order.push('sync');
      }),
      effect: vi.fn<SoundEffects['effect']>(),
      victory: vi.fn<SoundEffects['victory']>(() => {
        order.push('victory');
      }),
    };
    const s = { connected: true, level: -1, phase: 'running', won: false, sound } as unknown as EditorState;
    const message = { t: 'state', running: false, won: true, level: -1, rev: 5, phase: 'victory' } as Extract<
      Incoming,
      { t: 'state' }
    >;
    applySoundState(s, message);
    expect(order).toEqual(['sync', 'victory']);
    expect(sound.sync).toHaveBeenCalledWith(true, false);
    applySoundState(s, { ...message, level: -2 });
    expect(sound.victory).toHaveBeenCalledOnce();
  });
});
