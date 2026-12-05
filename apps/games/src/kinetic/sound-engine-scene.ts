import type { MachineSoundLoop } from '../shared/machine-sound-types.ts';
import type { SoundOutput } from './sound-engine-output.ts';
import { SoundLoops } from './sound-engine-loops.ts';
import { SoundScore } from './sound-score.ts';

export class SoundScene {
  running = false;
  private fresh = false;
  private readonly loops: SoundLoops;
  private readonly score: SoundScore;

  constructor(
    context: AudioContext,
    private readonly output: SoundOutput,
  ) {
    this.loops = new SoundLoops(context, output.effects);
    this.score = new SoundScore(context, output.music);
  }

  setRunning(running: boolean) {
    if (this.running === running) return;
    this.running = running;
    this.fresh = running;
    this.refresh();
  }

  setLoops(loops: MachineSoundLoop[]) {
    if (!this.running || !(this.output.audible('effects') || this.output.audible('music'))) return;
    this.fresh = true;
    if (this.output.audible('effects')) this.loops.set(loops);
    this.refresh();
  }

  refresh() {
    const active = this.running && this.fresh;
    if (active && this.output.audible('effects')) this.loops.sync(true);
    else this.loops.clear();
    this.score.sync(active && this.output.audible('music'));
  }

  silence() {
    this.fresh = false;
    this.loops.clear();
    this.score.sync(false);
  }

  reset() {
    this.fresh = false;
    this.loops.dispose();
    this.score.dispose();
  }
}
