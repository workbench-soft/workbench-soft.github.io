import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SoundEffects } from './sound.ts';
import type { SoundRuntime } from './sound-runtime.ts';
import { sessionEngine as engine, sessionFactory as create, sessionFixture } from './sound-session-fixture.ts';
vi.mock('./sound-factory.ts', async () => ({
  createSoundEngine: (await import('./sound-session-fixture.ts')).sessionFactory,
}));
let fixture: ReturnType<typeof sessionFixture>;
beforeEach(() => {
  fixture = sessionFixture();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('Pending activation cancellation', () => {
  it.each(['mute', 'hide', 'disconnect', 'dispose'])('ignores a late engine after %s', async (action) => {
    let finish!: (engine: SoundRuntime) => void;
    create.mockReturnValueOnce(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    const sound = new SoundEffects();
    sound.sync(true, false);
    sound.toggle();
    sound.preview();
    await vi.waitFor(() => expect(create).toHaveBeenCalledOnce());
    if (action === 'mute') sound.toggle();
    if (action === 'hide') sound.setForeground(false);
    if (action === 'disconnect') sound.sync(false, false);
    if (action === 'dispose') sound.dispose();
    finish(engine);
    await vi.waitFor(() => expect(engine.dispose).toHaveBeenCalledOnce());
    expect(fixture.contexts[0].closes).toBe(1);
    expect(engine.play).not.toHaveBeenCalled();
    expect(engine.wake).not.toHaveBeenCalled();
    sound.dispose();
  });
  it('bounds a stalled module load and discards its later result', async () => {
    vi.useFakeTimers();
    let finish!: (engine: SoundRuntime) => void;
    create.mockReturnValueOnce(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    const sound = new SoundEffects();
    sound.sync(true, false);
    sound.toggle();
    await vi.advanceTimersByTimeAsync(8000);
    expect(sound.status).toBe('failed');
    expect(fixture.contexts[0].closes).toBe(1);
    finish(engine);
    await vi.advanceTimersByTimeAsync(0);
    expect(engine.dispose).toHaveBeenCalledOnce();
    expect(sound.status).toBe('failed');
    sound.dispose();
  });
  it('plays one explicit preview after activation without starting a simulation', async () => {
    fixture.saved.set('kinetic-sound', 'on');
    const sound = new SoundEffects();
    sound.sync(true, false);
    sound.preview();
    await vi.waitFor(() => expect(sound.status).toBe('ready'));
    expect(engine.play).toHaveBeenCalledExactlyOnceWith('preview');
    expect(engine.setRunning).toHaveBeenLastCalledWith(false);
    sound.setVolume(0);
    sound.preview();
    expect(engine.play).toHaveBeenCalledOnce();
    sound.dispose();
  });
});
