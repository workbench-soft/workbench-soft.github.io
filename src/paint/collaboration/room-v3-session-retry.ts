import { SharedRoomFailure } from './room-api';
import { roomScheduler } from './room-session-types';
import type { V3SessionOptions, V3SessionStatus } from './room-v3-session-types';

/** Connects again after a lost network, so a person does not have to press Reconnect. */
export function createV3SessionRetry(
  { scheduler = roomScheduler, events = globalThis.window }: V3SessionOptions,
  status: () => V3SessionStatus,
  connect: () => Promise<void>,
  fail: (cause: SharedRoomFailure) => void,
) {
  let timer: ReturnType<typeof scheduler.schedule> | null = null;
  let attempts = 0;
  const lost = () => {
    const { phase, error } = status();
    return phase === 'offline' && error === 'network';
  };
  const cancel = () => {
    if (timer !== null) scheduler.cancel(timer);
    timer = null;
  };
  function later() {
    if (timer !== null || !lost()) return;
    timer = scheduler.schedule(run, Math.min(30_000, 1000 * 2 ** Math.min(attempts++, 5)));
  }
  function run() {
    timer = null;
    // An edit that still ends refuses the connection without a new status, so ask again.
    if (lost()) void connect().catch(later);
  }
  const online = () => {
    cancel();
    attempts = 0;
    run();
  };
  // An open socket can stay silent for minutes after the network is gone.
  const offline = () => {
    if (status().phase === 'ready') fail(new SharedRoomFailure('network'));
  };
  events?.addEventListener('online', online);
  events?.addEventListener('offline', offline);
  return {
    changed({ phase }: V3SessionStatus) {
      if (phase === 'ready') attempts = 0;
      if (lost()) later();
      else cancel();
    },
    dispose() {
      cancel();
      events?.removeEventListener('online', online);
      events?.removeEventListener('offline', offline);
    },
  };
}
