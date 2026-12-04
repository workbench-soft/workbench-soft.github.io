import { SoundContext } from './sound-engine-context.ts';
import { SOUND_FADE } from './sound-voice.ts';
import type { SoundEngineState } from './sound-engine-state.ts';

export type SoundLevels = { master: number; effects: number; music: number };
const ratio = (value: number) => (Number.isFinite(value) ? Math.max(0, Math.min(100, value)) / 100 : 0);

export class SoundOutput {
  readonly effects: GainNode;
  readonly music: GainNode;
  readonly lifecycle: SoundContext;
  private readonly master: GainNode;
  private levels: SoundLevels = { master: 1, effects: 1, music: 0 };
  private readonly targets = new Map<GainNode, number>();

  constructor(
    readonly context: AudioContext,
    ready: () => void,
    state: (state: SoundEngineState) => void,
  ) {
    const nodes: GainNode[] = [];
    try {
      this.master = context.createGain();
      nodes.push(this.master);
      this.effects = context.createGain();
      nodes.push(this.effects);
      this.music = context.createGain();
      nodes.push(this.music);
      this.master.gain.value = 0;
      this.music.gain.value = 0;
      this.targets.set(this.master, 0).set(this.effects, 1).set(this.music, 0);
      this.effects.connect(this.master);
      this.music.connect(this.master);
      this.master.connect(context.destination);
      this.lifecycle = new SoundContext(context, (active) => this.gain(active), ready, state);
    } catch (error) {
      for (const node of nodes) node.disconnect();
      try {
        void context.close().catch(() => {});
      } catch {
        /* A failed context can already be closed. */
      }
      throw error;
    }
  }

  setLevels(levels: SoundLevels) {
    const master = ratio(levels.master),
      effects = ratio(levels.effects),
      music = ratio(levels.music);
    if (master === this.levels.master && effects === this.levels.effects && music === this.levels.music) return false;
    this.levels = { master, effects, music };
    this.ramp(this.effects, this.levels.effects);
    this.ramp(this.music, this.levels.music);
    this.gain(this.lifecycle.awake);
    return true;
  }

  audible(channel: 'effects' | 'music') {
    return (
      this.lifecycle.awake && this.context.state === 'running' && this.levels.master > 0 && this.levels[channel] > 0
    );
  }

  private gain(active: boolean) {
    // Worst-case source peaks total 2.2; this gain keeps the final peak below 0.352.
    this.ramp(this.master, active ? this.levels.master * 0.16 : 0);
  }

  private ramp(node: GainNode, value: number) {
    if (this.targets.get(node) === value) return;
    this.targets.set(node, value);
    const now = this.context.currentTime;
    const current = Math.max(0, node.gain.value);
    node.gain.cancelScheduledValues(now);
    node.gain.setValueAtTime(current, now);
    node.gain.linearRampToValueAtTime(value, now + SOUND_FADE);
  }

  dispose() {
    this.lifecycle.dispose();
    this.effects.disconnect();
    this.music.disconnect();
    this.master.disconnect();
  }
}
