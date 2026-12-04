import { afterEach, describe, expect, it, vi } from 'vitest';
import { ReplayPlayback } from './replay-playback.ts';
import type { ReplayRenderer } from './replay-renderer.ts';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
function fixture() {
  const frames = new Map<number, FrameRequestCallback>();
  let sequence = 0;
  const visibility = { visibilityState: 'visible' };
  vi.stubGlobal('document', visibility);
  vi.spyOn(performance, 'now').mockReturnValue(0);
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    frames.set(++sequence, callback);
    return sequence;
  });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
  const renderer = {
    tick: 0,
    document: { checkpoint: { tick: 600 } },
    draw: vi.fn<(tick: number) => void>((tick) => {
      renderer.tick = Math.max(0, Math.min(600, tick));
    }),
  };
  const changed = vi.fn<(tick: number, playing: boolean) => void>();
  const player = new ReplayPlayback(renderer as unknown as ReplayRenderer, changed);
  const advance = (now: number) => {
    const pending = [...frames.values()];
    frames.clear();
    for (const frame of pending) frame(now);
  };
  return { player, renderer, changed, advance, frames, visibility };
}
describe('Isolated replay playback scheduling', () => {
  it('draws on frames while limiting DOM readouts to four updates per second', () => {
    const f = fixture();
    f.player.play();
    f.player.play();
    for (let time = 16; time <= 960; time += 16) f.advance(time);
    expect(f.renderer.draw).toHaveBeenCalledTimes(60);
    expect(f.changed).toHaveBeenCalledTimes(4);
    expect(f.renderer.tick).toBeCloseTo(57.6);
    expect(f.frames.size).toBe(1);
    f.player.seek(123);
    expect(f.renderer.tick).toBe(123);
    expect(f.changed).toHaveBeenCalledTimes(5);
    expect(f.frames.size).toBe(0);
    f.player.pause();
    expect(f.changed).toHaveBeenCalledTimes(5);
  });
  it('bounds stalled frames, applies playback speed, pauses hidden pages and never notifies after disposal', () => {
    const f = fixture();
    f.player.speed = 2;
    f.player.play();
    f.advance(1000);
    expect(f.renderer.tick).toBe(12);
    f.visibility.visibilityState = 'hidden';
    f.advance(1016);
    expect(f.player.playing).toBe(false);
    expect(f.frames.size).toBe(0);
    expect(f.renderer.tick).toBe(12);
    f.visibility.visibilityState = 'visible';
    f.player.play();
    const calls = f.changed.mock.calls.length;
    f.player.dispose();
    f.advance(2000);
    expect(f.frames.size).toBe(0);
    expect(f.changed).toHaveBeenCalledTimes(calls);
  });
  it('stops at the recorded end and restarts playback from the beginning', () => {
    const f = fixture();
    f.player.seek(599);
    f.player.play();
    f.advance(100);
    expect(f.renderer.tick).toBe(600);
    expect(f.player.playing).toBe(false);
    expect(f.frames.size).toBe(0);
    f.player.play();
    expect(f.renderer.tick).toBe(0);
    expect(f.player.playing).toBe(true);
    f.player.dispose();
  });
});
