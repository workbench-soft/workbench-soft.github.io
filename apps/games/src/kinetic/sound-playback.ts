import { SoundActivation } from './sound-activation.ts';
import { SoundConditions } from './sound-conditions.ts';
import type { SoundPreferences } from './sound-settings.ts';
import type { SoundRuntime } from './sound-runtime.ts';

export class SoundPlayback {
  readonly activation = new SoundActivation(() => this.apply());
  readonly conditions: SoundConditions;
  private eligible = false;
  private current?: SoundRuntime;
  private queuedPreview = false;
  private recordedMusic = false;

  constructor(
    private readonly levels: SoundPreferences,
    private readonly changed: () => void,
  ) {
    this.conditions = new SoundConditions(levels);
  }
  get status() {
    return this.conditions.status(this.activation.state);
  }
  get needsEffects() {
    return this.conditions.needsEffects(this.activation.state);
  }
  get needsFrame() {
    return (
      this.conditions.allowed &&
      this.conditions.running &&
      this.status === 'ready' &&
      this.levels.master > 0 &&
      (this.levels.effects > 0 || this.levels.music > 0)
    );
  }
  setRecordedMusic(playing: boolean) {
    if (this.recordedMusic === playing) return;
    this.recordedMusic = playing;
    this.apply();
  }

  get engine() {
    return this.activation.engine;
  }

  sync(connected: boolean, running: boolean) {
    if (this.conditions.sync(connected, running)) this.apply();
  }
  setForeground(visible: boolean) {
    if (this.conditions.foreground === visible) return;
    this.conditions.foreground = visible;
    this.apply();
  }
  unlock(retry = false) {
    if (!this.conditions.allowed) return;
    if (this.status === 'waiting' || (retry && (this.status === 'failed' || this.status === 'interrupted')))
      this.activation.start();
  }
  preview() {
    if (!this.conditions.allowed || this.levels.master <= 0 || this.levels.effects <= 0) return;
    this.queuedPreview = true;
    this.unlock(true);
    this.flushPreview();
  }
  effect(kind: 'click' | 'signal' | 'victory') {
    if (this.conditions.allowed && this.status === 'ready') this.engine?.play(kind);
  }
  apply() {
    const engine = this.engine;
    const allowed = this.conditions.allowed;
    const fresh = this.current !== engine;
    const wake = allowed && (fresh || !this.eligible) && (!fresh || this.activation.state === 'ready');
    // A run or volume update can arrive before native resume completes.
    // Keep that engine fresh until the ready transition can actually wake it.
    if (wake || !engine) this.current = engine;
    this.eligible = allowed;
    if (!allowed || this.levels.master <= 0 || this.levels.effects <= 0) this.queuedPreview = false;
    if (!allowed && this.activation.state === 'loading') return this.activation.cancel();
    if (allowed && engine) {
      engine.setLevels(this.recordedMusic ? { ...this.levels, music: 0 } : this.levels);
      engine.setRunning(this.conditions.running);
      if (wake) engine.wake();
    } else engine?.silence();
    this.flushPreview();
    this.changed();
  }
  private flushPreview() {
    if (!this.queuedPreview || !this.conditions.allowed || this.status !== 'ready') return;
    this.queuedPreview = false;
    this.engine?.play('preview');
  }
  dispose() {
    this.conditions.disposed = true;
    this.queuedPreview = false;
    this.activation.dispose();
  }
}
