import {
  emptyPresence,
  type PresenceAwareness,
  type PresenceIdentity,
  type PresenceSample,
  type PresenceScheduler,
  type PresenceSize,
} from './presence-types';
import { validatePaintPresence, validatePresenceIdentity } from './presence-validation';

const interval = 50;
export const presenceScheduler: PresenceScheduler = {
  now: () => performance.now(),
  schedule: (callback, delay) => setTimeout(callback, delay),
  cancel: (handle) => clearTimeout(handle as ReturnType<typeof setTimeout>),
};

export function createPresenceSender(
  awareness: PresenceAwareness,
  identity: PresenceIdentity,
  size: () => PresenceSize,
  scheduler = presenceScheduler,
) {
  let user = validatePresenceIdentity(identity);
  let pending = emptyPresence;
  let last = -Infinity;
  let timer: unknown = null;
  let disposed = false;
  const cancel = () => {
    if (timer !== null) scheduler.cancel(timer);
    timer = null;
  };
  const flush = () => {
    cancel();
    if (disposed) return;
    last = scheduler.now();
    const value = validatePaintPresence({ version: 1, user, ...pending }, size()) ?? {
      version: 1,
      user,
      ...emptyPresence,
    };
    awareness.setLocalStateField('paint', value);
  };
  const enqueue = (immediate = false) => {
    const delay = Math.max(0, Math.min(interval, interval - (scheduler.now() - last)));
    if (immediate || delay === 0) flush();
    else if (timer === null) timer = scheduler.schedule(flush, delay);
  };
  return {
    push(sample: PresenceSample, immediate = false) {
      if (disposed) return;
      pending = sample;
      enqueue(immediate);
    },
    identity(value: PresenceIdentity) {
      if (disposed) return;
      user = validatePresenceIdentity(value);
      enqueue();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      cancel();
      awareness.setLocalStateField('paint', null);
    },
  };
}
