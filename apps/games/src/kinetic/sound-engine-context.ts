import { afterFade } from './sound-fade.ts';
import { SoundContextActions } from './sound-engine-actions.ts';
import { observeEngineState, readEngineState, type SoundEngineState } from './sound-engine-state.ts';

export class SoundContext {
  awake = false;
  private disposed = false;
  private quiet = false;
  private reported?: SoundEngineState;
  private cancelFade?: () => void;
  private readonly actions: SoundContextActions;
  private readonly unlisten: () => void;

  constructor(
    private readonly context: AudioContext,
    private readonly volume: (active: boolean) => void,
    private readonly ready: () => void,
    private readonly notify: (state: SoundEngineState) => void,
  ) {
    this.actions = new SoundContextActions(
      context,
      (action) => {
        if (action === 'suspend' && this.awake) this.wake();
        else this.changed();
      },
      (action) => {
        if (action !== 'resume') return;
        this.awake = false;
        this.quiet = true;
        this.volume(false);
        this.report(readEngineState(context) === 'closed' ? 'closed' : 'failed');
      },
    );
    this.unlisten = observeEngineState(context, () => this.changed());
  }

  wake() {
    if (this.disposed) return;
    const state = readEngineState(this.context);
    if (state === 'closed') return this.changed();
    const active = this.awake && state === 'running' && this.reported === 'running';
    if (active && !this.actions.pending.suspend) return;
    const changed = !this.awake;
    this.awake = true;
    this.quiet = false;
    this.cancelFade?.();
    this.cancelFade = undefined;
    if (state === 'running' && !this.actions.pending.suspend) this.changed(changed);
    else this.actions.run('resume');
  }

  silence() {
    if (this.disposed || this.quiet) return;
    this.quiet = true;
    this.awake = false;
    this.volume(false);
    if (readEngineState(this.context) !== 'running') return;
    this.cancelFade = afterFade(this.context, 'suspend', () => {
      this.cancelFade = undefined;
      if (!this.awake) this.suspend();
    });
  }

  private changed(force = false) {
    if (this.disposed) return;
    const state = readEngineState(this.context);
    if (state === 'running' && this.quiet) {
      if (!this.cancelFade) this.suspend();
      return;
    }
    this.volume(this.awake && state === 'running');
    const changed = this.report(state);
    if (!this.disposed && this.awake && state === 'running' && (force || changed)) this.ready();
  }

  private suspend() {
    if (!this.disposed && readEngineState(this.context) === 'running') this.actions.run('suspend');
  }

  private report(state: SoundEngineState) {
    if (state === this.reported) return false;
    this.reported = state;
    this.notify(state);
    return true;
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.awake = false;
    this.unlisten();
    this.cancelFade?.();
    this.actions.dispose();
  }
}
