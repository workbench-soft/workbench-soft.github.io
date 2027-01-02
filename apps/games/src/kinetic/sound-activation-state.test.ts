import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { SoundEffects } from './sound.ts';
import { TestAudioContext } from './sound-engine-test-context.ts';

beforeEach(async () => {
  // Keep the initial module transform outside the fake clock used by activation polling.
  await import('./sound-engine.ts');
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function fixture(state: TestAudioContext['state'] = 'suspended') {
  const context = new TestAudioContext();
  context.state = state;
  function Context() {
    return context.api();
  }
  vi.stubGlobal('AudioContext', Context);
  vi.stubGlobal('window', {
    AudioContext: Context,
    localStorage: { getItem: () => null, setItem() {} },
  });
  const sound = new SoundEffects();
  sound.sync(true, true);
  return { sound, context };
}
const frame = { impacts: [], loops: [{ id: 'fan', kind: 'fan' as const, speed: 1 }] };

it.each(['suspended', 'interrupted'] as const)('requires explicit retry after startup remains %s', async (state) => {
  const { sound, context } = fixture(state);
  context.resumeAction = () => Promise.resolve();
  sound.toggle();
  await vi.waitFor(() => expect(sound.status).toBe('interrupted'));
  expect(context.resumes).toBe(1);
  expect(context.active()).toHaveLength(0);
  sound.unlock();
  sound.sync(true, true);
  sound.frame(frame);
  await vi.advanceTimersByTimeAsync(1);
  expect(context.resumes).toBe(1);
  context.resumeAction = undefined;
  sound.retry();
  await vi.waitFor(() => expect(sound.status).toBe('ready'));
  expect(context.resumes).toBe(2);
  sound.frame(frame);
  expect(context.active()).toHaveLength(1);
  sound.dispose();
  expect(context.closes).toBe(1);
  expect(vi.getTimerCount()).toBe(0);
});

it.each(['mute', 'hide', 'disconnect'])(
  'resumes an existing engine after %s and waits for fresh devices',
  async (kind) => {
    const { sound, context } = fixture();
    sound.toggle();
    await vi.waitFor(() => expect(sound.status).toBe('ready'));
    sound.frame(frame);
    expect(context.active()).toHaveLength(1);
    if (kind === 'mute') sound.toggle();
    if (kind === 'hide') sound.setForeground(false);
    if (kind === 'disconnect') sound.sync(false, false);
    await vi.advanceTimersByTimeAsync(60);
    expect(context.state).toBe('suspended');
    if (kind === 'mute') sound.toggle();
    if (kind === 'hide') sound.setForeground(true);
    if (kind === 'disconnect') sound.sync(true, true);
    await vi.waitFor(() => expect(sound.status).toBe('ready'));
    expect(context.resumes).toBe(2);
    expect(context.active()).toHaveLength(0);
    sound.frame(frame);
    expect(context.active()).toHaveLength(1);
    sound.dispose();
    expect(vi.getTimerCount()).toBe(0);
  },
);
