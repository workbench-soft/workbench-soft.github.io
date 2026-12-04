import type { MachineSoundImpact, MachineSoundLoop } from '../shared/machine-sound-types.ts';
import { SoundOutput, type SoundLevels } from './sound-engine-output.ts';
import { SoundVoices } from './sound-voices.ts';
import { SoundLoops } from './sound-engine-loops.ts';
import { SoundScore } from './sound-score.ts';
import { effectTones, impactTone } from './sound-synthesis.ts';

export class SoundEngine {
  private readonly output: SoundOutput;
  private readonly effects: SoundVoices;
  private readonly loops: SoundLoops;
  private readonly score: SoundScore;
  private running = false;
  private disposed = false;

  constructor(context: AudioContext) {
    this.output = new SoundOutput(context, () => this.refresh());
    this.effects = new SoundVoices(context, this.output.effects);
    this.loops = new SoundLoops(context, this.output.effects);
    this.score = new SoundScore(context, this.output.music);
  }

  setLevels(levels: SoundLevels) {
    if (this.disposed) return;
    this.output.setLevels(levels);
    if (!this.output.audible('effects')) this.effects.stop();
    this.refresh();
  }

  wake() {
    if (!this.disposed) this.output.lifecycle.wake();
  }

  setRunning(running: boolean) {
    if (this.disposed) return;
    this.running = running;
    if (!running) this.loops.clear();
    this.refresh();
  }

  setLoops(loops: MachineSoundLoop[]) {
    if (this.disposed || !this.running) return;
    this.loops.set(loops);
    this.refresh();
  }

  impact(event: MachineSoundImpact) {
    if (this.disposed || !this.running || !this.output.audible('effects') || typeof event.id !== 'string') return;
    const tone = impactTone(event);
    if (tone) this.effects.play('impact:' + event.id.slice(0, 100), [tone], 0, 0.1);
  }

  play(kind: 'click' | 'signal' | 'victory') {
    if (this.disposed || !this.output.audible('effects')) return;
    if (kind === 'signal' && !this.running) return;
    this.effects.play(kind, effectTones(kind), kind === 'victory' ? 2 : 1, kind === 'victory' ? 1.5 : 0.1);
  }

  silence() {
    if (this.disposed) return;
    this.loops.clear();
    this.score.sync(false);
    this.effects.stop();
    this.output.lifecycle.silence();
  }

  private refresh() {
    if (this.disposed) return;
    this.loops.sync(this.running && this.output.audible('effects'));
    this.score.sync(this.running && this.output.audible('music'));
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.effects.dispose();
    this.loops.dispose();
    this.score.dispose();
    this.output.dispose();
  }
}
