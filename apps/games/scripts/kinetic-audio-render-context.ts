import { audioNodeMetrics } from './kinetic-audio-metrics-nodes.ts';

export function offlineEngineContext(seconds: number, initial: AudioContextState = 'running') {
  const native = new OfflineAudioContext(1, Math.ceil(seconds * 48000), 48000);
  const nodes = audioNodeMetrics();
  const events = new EventTarget();
  let state = initial;
  const change = (next: AudioContextState) => {
    state = next;
    events.dispatchEvent(new Event('statechange'));
    return Promise.resolve();
  };
  native.addEventListener('statechange', () => {
    if (native.state === 'closed') void change('closed');
  });
  // Offline rendering has no hardware resume/suspend/close lifecycle. Only those
  // operations are adapted; every AudioNode, AudioParam and PCM sample is native.
  const context = {
    get currentTime() {
      return native.currentTime;
    },
    get state() {
      return state;
    },
    destination: native.destination,
    createGain: () => nodes.gain(native.createGain()),
    createOscillator: () => nodes.oscillator(native.createOscillator()),
    resume: () => change('running'),
    suspend: () => change('suspended'),
    close: () => change('closed'),
    addEventListener: events.addEventListener.bind(events),
    removeEventListener: events.removeEventListener.bind(events),
  } as unknown as AudioContext;
  return { native, context, nodes };
}
