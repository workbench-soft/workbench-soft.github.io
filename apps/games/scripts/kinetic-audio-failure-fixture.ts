import type { BrowserContext } from 'playwright';

export type AudioFailureMode = 'none' | 'unsupported' | 'constructor' | 'resume' | 'pending';
type AudioFailure = {
  mode: AudioFailureMode;
  contexts: AudioContext[];
  attempts: number;
  resumes: number;
  started: number;
  writesDenied: boolean;
  release?: () => Promise<void>;
};
declare global {
  interface Window {
    kineticAudioFailure: AudioFailure;
  }
}

export async function installAudioFailure(context: BrowserContext, failureMode: AudioFailureMode, denyWrites = false) {
  await context.addInitScript(
    ({ mode, writesDenied }) => {
      const fault: AudioFailure = { mode, writesDenied, contexts: [], attempts: 0, resumes: 0, started: 0 };
      window.kineticAudioFailure = fault;
      const keys = new Set(['kinetic-sound', 'kinetic-sound-volume', 'kinetic-effects-volume', 'kinetic-music-volume']);
      const write = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (fault.writesDenied && keys.has(key))
          throw new DOMException('Audio setting storage fixture', 'QuotaExceededError');
        write.call(this, key, value);
      };
      if (mode === 'unsupported') {
        localStorage.setItem('kinetic-sound', 'on');
        Object.defineProperty(window, 'AudioContext', { configurable: true, value: undefined });
        return;
      }
      const NativeContext = window.AudioContext;
      const state = Object.getOwnPropertyDescriptor(BaseAudioContext.prototype, 'state')!.get!;
      let pending: Promise<void> | undefined;
      window.AudioContext = class extends NativeContext {
        constructor(options?: AudioContextOptions) {
          fault.attempts++;
          if (fault.mode === 'constructor') throw new DOMException('Audio constructor fixture', 'NotSupportedError');
          super(options);
          fault.contexts.push(this);
          if (fault.mode === 'resume' || fault.mode === 'pending') void super.suspend().catch(() => {});
        }
        get state(): AudioContextState {
          if (fault.mode === 'resume' || fault.mode === 'pending') return 'suspended';
          return state.call(this) as AudioContextState;
        }
        resume() {
          fault.resumes++;
          if (fault.mode === 'resume')
            return Promise.reject(new DOMException('Audio resume fixture', 'NotAllowedError'));
          if (fault.mode === 'pending') {
            pending ??= new Promise<void>((resolve) => {
              fault.release = async () => {
                fault.mode = 'none';
                await super.resume().catch(() => {});
                resolve();
              };
            });
            return pending;
          }
          return super.resume();
        }
        createOscillator() {
          const node = super.createOscillator(),
            start = node.start.bind(node);
          node.start = (when = 0) => {
            fault.started++;
            start(when);
          };
          return node;
        }
      };
    },
    { mode: failureMode, writesDenied: denyWrites },
  );
}
