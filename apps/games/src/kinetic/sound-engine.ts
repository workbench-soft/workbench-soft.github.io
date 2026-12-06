import type { MachineSoundImpact, MachineSoundLoop } from '../shared/machine-sound-types.ts';
import { SoundOutput, type SoundLevels } from './sound-engine-output.ts';
import { SoundVoices } from './sound-voices.ts';
import { SoundScene } from './sound-engine-scene.ts';
import { effectTones, impactTone, type SoundCue } from './sound-synthesis.ts';
import type { SoundEngineState } from './sound-engine-state.ts';

export class SoundEngine {
  private readonly output: SoundOutput;
  private readonly effects: SoundVoices;
  private readonly scene: SoundScene;
  private disposed = false;

  constructor(context: AudioContext, onState?: (state: SoundEngineState) => void) {
    this.output = new SoundOutput(
      context,
      () => this.scene.refresh(),
      (state) => {
        if (state !== 'running') {
          this.effects.dispose();
          this.scene.reset();
        }
        onState?.(state);
      },
    );
    this.effects = new SoundVoices(context, this.output.effects);
    this.scene = new SoundScene(context, this.output);
  }

  setLevels(levels: SoundLevels) {
    if (this.disposed || !this.output.setLevels(levels)) return;
    if (!this.output.audible('effects')) this.effects.stop();
    this.scene.refresh();
  }

  wake() {
    if (!this.disposed) this.output.lifecycle.wake();
  }

  setRunning(running: boolean) {
    if (!this.disposed) this.scene.setRunning(running);
  }

  setLoops(loops: MachineSoundLoop[]) {
    if (!this.disposed) this.scene.setLoops(loops);
  }

  impact(event: MachineSoundImpact) {
    if (this.disposed || !this.scene.running || !this.output.audible('effects') || typeof event.id !== 'string') return;
    const tone = impactTone(event);
    if (tone) this.effects.play('impact:' + event.id.slice(0, 100), [tone], 0, 0.1);
  }

  play(kind: SoundCue) {
    if (this.disposed || !this.output.audible('effects')) return;
    if (kind === 'signal' && !this.scene.running) return;
    const cooldown = kind === 'victory' ? 1.5 : kind === 'preview' ? 0.2 : 0.1;
    this.effects.play(kind, effectTones(kind), kind === 'victory' ? 2 : 1, cooldown);
  }

  silence() {
    if (this.disposed) return;
    this.scene.silence();
    this.effects.stop();
    this.output.lifecycle.silence();
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.effects.dispose();
    this.scene.reset();
    this.output.dispose();
  }
}
