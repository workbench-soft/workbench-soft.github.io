import { createSoundEngine } from './sound-factory.ts';
import { closeSoundContext, type SoundRuntime } from './sound-runtime.ts';
import type { SoundEngineState } from './sound-engine-state.ts';
import type { SoundRuntimeState } from './sound-status.ts';

export class SoundActivation {
  engine?: SoundRuntime;
  state: SoundRuntimeState = 'waiting';
  private context?: AudioContext;
  private generation = 0;
  private loading = false;
  private disposed = false;
  private timeout?: ReturnType<typeof setTimeout>;

  constructor(private readonly changed: () => void) {}

  start() {
    if (this.disposed || this.loading) return;
    if (typeof window.AudioContext !== 'function') return this.set('unavailable');
    if (this.engine) return this.engine.wake();
    const generation = ++this.generation;
    this.loading = true;
    this.set('loading');
    try {
      const context = (this.context = new AudioContext({ latencyHint: 'interactive' }));
      const resumed = context.resume();
      const built = Promise.resolve().then(async () => {
        const engine = await createSoundEngine(context, (state) => this.observe(generation, state));
        if (generation === this.generation) this.engine = engine;
        else engine.dispose();
      });
      this.timeout = setTimeout(() => this.fail(generation), 8000);
      void Promise.all([built, resumed]).then(
        () => {
          if (generation !== this.generation) return;
          this.loading = false;
          clearTimeout(this.timeout);
          this.set(context.state === 'running' ? 'ready' : 'interrupted');
        },
        () => this.fail(generation),
      );
    } catch {
      this.fail(generation);
    }
  }

  cancel() {
    this.generation++;
    this.loading = false;
    clearTimeout(this.timeout);
    const engine = this.engine;
    this.engine = undefined;
    if (engine) engine.dispose();
    else closeSoundContext(this.context);
    this.context = undefined;
    this.set('waiting');
  }

  private observe(generation: number, state: SoundEngineState) {
    if (generation !== this.generation) return;
    if (state === 'failed' || state === 'closed') return this.fail(generation);
    if (!this.loading) this.set(state === 'running' ? 'ready' : 'interrupted');
  }

  private fail(generation: number) {
    if (generation !== this.generation) return;
    this.cancel();
    this.set('failed');
  }

  private set(state: SoundRuntimeState) {
    if (this.state === state) return;
    this.state = state;
    this.changed();
  }

  dispose() {
    this.disposed = true;
    this.cancel();
  }
}
