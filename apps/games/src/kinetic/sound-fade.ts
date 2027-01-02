export const SOUND_FADE = 0.04;

// Page timers can run ahead of Web Audio. Allow two render quanta past the stop
// before disconnecting the source, and two more before suspending the context.
export function afterFade(context: AudioContext, stage: 'disconnect' | 'suspend', finish: () => void) {
  const blocks = stage === 'disconnect' ? 2 : 4;
  const target = context.currentTime + SOUND_FADE + (blocks * 128) / context.sampleRate;
  let retries = 20;
  const check = () => {
    if (context.state === 'running' && context.currentTime < target && retries-- > 0) {
      timer = setTimeout(check, 10);
    } else finish();
  };
  let timer = setTimeout(check, SOUND_FADE * 1000 + blocks * 5);
  return () => clearTimeout(timer);
}
