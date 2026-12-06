import { vi } from 'vitest';

export function viewportFixtureClock() {
  const frames = new Map<number, (time?: number) => void>();
  let frameId = 0;
  let time = 0;
  vi.stubGlobal('performance', { now: () => time });
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    frames.set(++frameId, (timestamp = time) => callback(timestamp));
    return frameId;
  });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
  function step(ms = 16) {
    time += ms;
    const pending = [...frames.values()];
    frames.clear();
    for (const callback of pending) callback(time);
  }
  return { frames, step };
}
