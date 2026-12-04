import { measuredTimers } from './kinetic-audio-measure-timers.ts';
import { requireAudio } from './kinetic-audio-metrics.ts';

export const timedRenderingAvailable = (context: object) =>
  typeof Reflect.get(context, 'suspend') === 'function' && typeof Reflect.get(context, 'resume') === 'function';

export function initialGraphTimers() {
  const timers = measuredTimers();
  return {
    pending: timers.pending,
    restore: timers.restore,
    check() {},
    schedule(callback: () => void, delay: number) {
      requireAudio(delay === 0, 'Initial-graph rendering cannot execute delayed actions');
      callback();
    },
  };
}
