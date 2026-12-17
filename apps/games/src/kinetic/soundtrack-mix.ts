export const TRACK_FADE = 1.6;
export const CONTROL_FADE = 0.22;

export class SoundtrackMix {
  readonly gain: GainNode;
  private from = 0;
  private to = 0;
  private start = 0;
  private end = 0;
  private suspend?: ReturnType<typeof setTimeout>;

  constructor(readonly context: AudioContext = new AudioContext()) {
    this.gain = context.createGain();
    this.gain.gain.value = 0;
    this.gain.connect(context.destination);
  }

  set(volume: number, seconds = CONTROL_FADE) {
    if (volume === this.to) return;
    const now = this.context.currentTime;
    const span = this.end - this.start;
    const progress = span > 0 ? Math.min(1, Math.max(0, (now - this.start) / span)) : 1;
    const current = this.from + (this.to - this.from) * progress;
    this.gain.gain.cancelScheduledValues(now);
    this.gain.gain.setValueAtTime(current, now);
    this.gain.gain.linearRampToValueAtTime(volume, now + seconds);
    this.from = current;
    this.to = volume;
    this.start = now;
    this.end = now + seconds;
  }

  wake() {
    clearTimeout(this.suspend);
  }

  pause() {
    this.wake();
    this.set(0);
    this.suspend = setTimeout(() => void this.context.suspend().catch(() => {}), CONTROL_FADE * 1000 + 30);
  }
}

export function scheduleTrack(
  context: AudioContext,
  output: GainNode,
  buffer: AudioBuffer,
  at: number,
  ended?: () => void,
) {
  const voice = context.createBufferSource();
  const level = context.createGain();
  const fade = Math.min(TRACK_FADE, buffer.duration / 3);
  const end = at + buffer.duration;
  voice.buffer = buffer;
  voice.connect(level).connect(output);
  level.gain.setValueAtTime(0, at);
  level.gain.linearRampToValueAtTime(1, at + fade);
  level.gain.setValueAtTime(1, end - fade);
  level.gain.linearRampToValueAtTime(0, end);
  voice.addEventListener(
    'ended',
    () => {
      voice.disconnect();
      level.disconnect();
      ended?.();
    },
    { once: true },
  );
  voice.start(at);
  const fadeOut = () => {
    const now = context.currentTime;
    if (now >= end) return;
    if (now < at) {
      voice.stop(now);
      return;
    }
    const volume = Math.max(0, Math.min(1, (now - at) / fade, (end - now) / fade));
    const stop = Math.min(end, now + CONTROL_FADE);
    level.gain.cancelScheduledValues(now);
    level.gain.setValueAtTime(volume, now);
    level.gain.linearRampToValueAtTime(0, stop);
    voice.stop(stop);
  };
  return { end, fade, fadeOut };
}
