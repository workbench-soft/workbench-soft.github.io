import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SoundEffects } from './sound.ts';
import { sessionEngine as engine, sessionFactory as create, sessionFixture } from './sound-session-fixture.ts';

vi.mock('./sound-factory.ts', async () => ({
  createSoundEngine: (await import('./sound-session-fixture.ts')).sessionFactory,
}));
let fixture: ReturnType<typeof sessionFixture>;
beforeEach(() => {
  fixture = sessionFixture();
});
afterEach(() => vi.unstubAllGlobals());

describe('Gesture-gated local sound session', () => {
  it('defers synthesis, starts one context, and preserves remembered gesture gating', async () => {
    const muted = new SoundEffects();
    muted.sync(true, true);
    muted.unlock();
    expect(create).not.toHaveBeenCalled();
    fixture.saved.set('kinetic-sound', 'on');
    const sound = new SoundEffects();
    sound.sync(true, true);
    sound.frame(undefined, 0.8, true);
    expect(sound.status).toBe('waiting');
    expect(fixture.contexts).toHaveLength(0);
    sound.unlock();
    sound.unlock();
    expect(fixture.contexts).toHaveLength(1);
    expect(fixture.contexts[0].resumes).toBe(1);
    expect(sound.status).toBe('loading');
    await vi.waitFor(() => expect(sound.status).toBe('ready'));
    expect(create).toHaveBeenCalledOnce();
    sound.frame(undefined, 0.8, true);
    expect(engine.impact).toHaveBeenCalledWith({ id: 'legacy-impact', material: 'metal', level: 0.8 });
    expect(engine.play).toHaveBeenCalledWith('signal');
    muted.dispose();
    sound.dispose();
  });

  it('drops paused/hidden/disconnected observations and reuses one engine', async () => {
    const sound = new SoundEffects();
    sound.sync(true, true);
    sound.toggle();
    await vi.waitFor(() => expect(sound.status).toBe('ready'));
    sound.setForeground(false);
    sound.frame(undefined, 1);
    expect(engine.silence).toHaveBeenCalledOnce();
    expect(engine.impact).not.toHaveBeenCalled();
    sound.setForeground(true);
    sound.sync(true, false);
    sound.frame(undefined, 1);
    expect(engine.impact).not.toHaveBeenCalled();
    sound.victory();
    expect(engine.play).toHaveBeenCalledWith('victory');
    sound.sync(false, false);
    sound.unlock();
    sound.frame(undefined, 1);
    sound.sync(true, true);
    expect(create).toHaveBeenCalledOnce();
    sound.dispose();
    sound.unlock();
    sound.sync(true, true);
    expect(engine.dispose).toHaveBeenCalledOnce();
    expect(create).toHaveBeenCalledOnce();
  });

  it('does not reconfigure, wake or rerender on unchanged run observations', async () => {
    const sound = new SoundEffects();
    sound.sync(true, true);
    sound.toggle();
    await vi.waitFor(() => expect(sound.status).toBe('ready'));
    const render = vi.fn<() => void>();
    const unsubscribe = sound.subscribe(render);
    vi.clearAllMocks();
    for (let frame = 0; frame < 1500; frame++) sound.sync(true, true);
    expect(engine.setLevels).not.toHaveBeenCalled();
    expect(engine.setRunning).not.toHaveBeenCalled();
    expect(engine.wake).not.toHaveBeenCalled();
    expect(render).not.toHaveBeenCalled();
    sound.toggle();
    engine.wake.mockClear();
    sound.setLevel('effects', 25);
    sound.setLevel('music', 0);
    sound.setVolume(35);
    sound.frame(undefined, 1, true);
    expect(engine.wake).not.toHaveBeenCalled();
    expect(new SoundEffects().preferences).toEqual({ enabled: false, master: 35, effects: 25, music: 0 });
    unsubscribe();
    sound.dispose();
  });
});
