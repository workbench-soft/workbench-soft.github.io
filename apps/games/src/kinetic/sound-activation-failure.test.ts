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

function unavailable() {
  throw new Error('Audio resources unavailable');
}

describe('Recoverable audio startup', () => {
  it('reports constructor failure and recovers only after an explicit retry', async () => {
    const original = window.AudioContext;
    vi.stubGlobal('AudioContext', unavailable);
    const sound = new SoundEffects();
    sound.sync(true, false);
    sound.toggle();
    expect(sound.enabled).toBe(true);
    expect(sound.status).toBe('failed');
    expect(create).not.toHaveBeenCalled();
    vi.stubGlobal('AudioContext', original);
    sound.sync(true, false);
    sound.unlock();
    expect(fixture.contexts).toHaveLength(0);
    expect(sound.status).toBe('failed');
    sound.retry();
    await vi.waitFor(() => expect(sound.status).toBe('ready'));
    expect(fixture.contexts).toHaveLength(1);
    sound.dispose();
  });
  it('closes a failed module load and creates one replacement on retry', async () => {
    create.mockRejectedValueOnce(new Error('Module unavailable'));
    const sound = new SoundEffects();
    sound.sync(true, true);
    sound.toggle();
    await vi.waitFor(() => expect(sound.status).toBe('failed'));
    expect(fixture.contexts[0].closes).toBe(1);
    sound.retry();
    sound.retry();
    await vi.waitFor(() => expect(sound.status).toBe('ready'));
    expect(fixture.contexts).toHaveLength(2);
    expect(create).toHaveBeenCalledTimes(2);
    sound.dispose();
  });
  it('replaces a closed engine and ignores its later stale state notifications', async () => {
    const sound = new SoundEffects();
    sound.sync(true, true);
    sound.toggle();
    await vi.waitFor(() => expect(sound.status).toBe('ready'));
    const old = create.mock.calls[0][1];
    old('closed');
    expect(sound.status).toBe('failed');
    expect(engine.dispose).toHaveBeenCalledOnce();
    sound.retry();
    await vi.waitFor(() => expect(sound.status).toBe('ready'));
    old('failed');
    expect(sound.status).toBe('ready');
    expect(fixture.contexts).toHaveLength(2);
    sound.dispose();
  });
  it('keeps unsupported audio explicit without blocking preference changes', () => {
    Reflect.deleteProperty(window, 'AudioContext');
    const sound = new SoundEffects();
    sound.sync(true, true);
    sound.toggle();
    sound.setLevel('effects', 35);
    expect(sound.status).toBe('unavailable');
    expect(sound.available).toBe(false);
    expect(sound.preferences.effects).toBe(35);
    expect(create).not.toHaveBeenCalled();
    sound.dispose();
  });
});
