import type { BrowserContext } from 'playwright';

type Source = { node: OscillatorNode; active: boolean; connected: boolean };
export type AudioProbe = {
  contexts: AudioContext[];
  sources: Source[];
  started: number;
  peak: number;
  suspended: number;
  closed: number;
};
declare global {
  interface Window {
    kineticAudioProbe: AudioProbe;
  }
}

export async function installAudioProbe(context: BrowserContext) {
  await context.addInitScript(() => {
    const NativeContext = window.AudioContext;
    const probe = { contexts: [], sources: [], started: 0, peak: 0, suspended: 0, closed: 0 } as AudioProbe;
    window.kineticAudioProbe = probe;
    window.AudioContext = class extends NativeContext {
      constructor(options?: AudioContextOptions) {
        super(options);
        probe.contexts.push(this);
      }
      createOscillator() {
        const node = super.createOscillator();
        const source = { node, active: false, connected: false };
        probe.sources.push(source);
        const start = node.start.bind(node);
        const connect = node.connect;
        const disconnect = node.disconnect;
        node.start = (when = 0) => {
          start(when);
          source.active = true;
          probe.started++;
          probe.peak = Math.max(probe.peak, probe.sources.filter((voice) => voice.active).length);
        };
        node.connect = ((...args: unknown[]) => {
          const result = Reflect.apply(connect, node, args);
          source.connected = true;
          return result;
        }) as OscillatorNode['connect'];
        node.disconnect = ((...args: unknown[]) => {
          const result = Reflect.apply(disconnect, node, args);
          source.connected = false;
          return result;
        }) as OscillatorNode['disconnect'];
        node.addEventListener('ended', () => {
          source.active = false;
        });
        return node;
      }
      suspend() {
        probe.suspended++;
        return super.suspend();
      }
      close() {
        probe.closed++;
        return super.close();
      }
    };
  });
}
