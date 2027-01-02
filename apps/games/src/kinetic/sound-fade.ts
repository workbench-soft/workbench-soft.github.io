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
  let retries = 40;
  const check = () => {
    const waiting = pending() > 0 || context.currentTime < target;
    if (waiting && context.sampleRate > 0 && context.state === 'running' && retries-- > 0) {
      timer = setTimeout(check, 10);
      return;
    }
    cancel();
    finish();
  };
  let timer = setTimeout(check, SOUND_FADE * 1000 + (voice ? 10 : 20));
  return cancel;
}
