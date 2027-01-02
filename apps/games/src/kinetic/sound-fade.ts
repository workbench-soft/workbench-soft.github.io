export const SOUND_FADE = 0.04;
const retiring = new WeakMap<AudioContext, number>();

// WebKit can report a clock past stop() before delivering ended. Keep the
// silent graph connected until that event, with a deadline for stalled devices.
export function afterFade(context: AudioContext, stage: 'disconnect' | 'suspend', finish: () => void) {
  const pending = () => retiring.get(context) ?? 0;
  const voice = stage === 'disconnect';
  if (voice) retiring.set(context, pending() + 1);
  let done = false;
  const cancel = () => {
    if (done) return;
    done = true;
    clearTimeout(timer);
    if (voice) retiring.set(context, pending() - 1);
  };
  const target = context.currentTime + SOUND_FADE + 512 / context.sampleRate;
  // A buffered output may pause its clock for seconds while filling the device
  // after resume. Back off after the initial fade instead of polling at 100 Hz.
  let elapsed = 0;
  const check = () => {
    const waiting = pending() > 0 || context.currentTime < target;
    const limit = context.baseLatency > 0 ? 3500 : 400;
    if (waiting && context.sampleRate > 0 && context.state === 'running' && elapsed < limit) {
      const delay = elapsed < 400 ? 10 : 100;
      elapsed += delay;
      timer = setTimeout(check, delay);
      return;
    }
    cancel();
    finish();
  };
  let timer = setTimeout(check, SOUND_FADE * 1000 + (voice ? 10 : 20));
  return cancel;
}
