import { vi } from 'vitest';
import { createSmartSelectionSession } from './engine/smart-selection-session';
import type { SmartContext, SmartWorker } from './engine/smart-selection-session-types';

function worker() {
  return {
    onmessage: null as SmartWorker['onmessage'],
    onerror: null as SmartWorker['onerror'],
    onmessageerror: null as SmartWorker['onmessageerror'],
    postMessage: vi.fn(),
    terminate: vi.fn(),
  };
}

export function smartSessionFixture() {
  const context: SmartContext = { request: 0, version: 7, layerId: 2, tool: 'smart', gesture: false };
  const workers: ReturnType<typeof worker>[] = [];
  const timers = new Map<number, () => void>();
  let nextTimer = 0;
  const ports = {
    read: () => context,
    nextRequest: () => ++context.request,
    worker: vi.fn(() => {
      const next = worker();
      workers.push(next);
      return next;
    }),
    pixels: vi.fn((width: number, height: number) => new Uint8ClampedArray(width * height * 4)),
    schedule: vi.fn((callback: () => void, _delay: number) => {
      timers.set(++nextTimer, callback);
      return nextTimer;
    }),
    clearTimer: vi.fn((id: number) => {
      timers.delete(id);
    }),
    pending: vi.fn(),
    finish: vi.fn(),
    progress: vi.fn(),
    say: vi.fn(),
  };
  const result = vi.fn();
  const session = createSmartSelectionSession(ports);
  const start = () => session.start({ x: 8, y: 4 }, 64, 32, 'fast', result);
  const reply = (data: Parameters<NonNullable<SmartWorker['onmessage']>>[0]['data']) =>
    workers.at(-1)!.onmessage!({ data } as MessageEvent<typeof data>);
  return { context, workers, timers, ports, result, session, start, reply };
}
