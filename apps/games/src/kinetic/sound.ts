import { SoundPreferenceStore } from './sound-preference-store.ts';
import { SoundPlayback } from './sound-playback.ts';
import { playSoundFrame } from './sound-playback-frame.ts';
import type { SoundChannel } from './sound-settings.ts';
import type { MachineSoundFrame } from '../shared/machine-sound-types.ts';

export class SoundEffects {
  private readonly settings = new SoundPreferenceStore();
  readonly preferences = this.settings.values;
  private readonly playback = new SoundPlayback(this.preferences, () => this.notify());
  private readonly listeners = new Set<() => void>();
  private snapshot = '';

  setRecordedMusic(playing: boolean) {
    this.playback.setRecordedMusic(playing);
  }

  get enabled() {
    return this.preferences.enabled;
  }
  get volume() {
    return this.preferences.master;
  }
  get saved() {
    return this.settings.saved;
  }
  get available() {
    return this.playback.conditions.available;
  }
  get status() {
    return this.playback.status;
  }
  get needsEffects() {
    return this.playback.needsEffects;
  }
  subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
  toggle() {
    this.settings.set('enabled', !this.enabled);
    this.playback.apply();
    if (this.enabled) this.retry();
  }
  setVolume(value: number) {
    this.setLevel('master', value);
  }
  setLevel(channel: SoundChannel, value: number) {
    if (this.settings.set(channel, value)) this.playback.apply();
  }
  unlock() {
    this.playback.unlock();
  }
  retry() {
    this.playback.unlock(true);
  }
  preview() {
    this.playback.preview();
  }
  sync(connected: boolean, running: boolean) {
    this.playback.sync(connected, running);
  }
  setForeground(visible: boolean) {
    this.playback.setForeground(visible);
  }
  frame(audio: MachineSoundFrame | undefined, impact = 0, signalChanged = false) {
    const engine = this.playback.engine;
    if (!engine || !this.playback.needsFrame) return;
    if (this.needsEffects) playSoundFrame(engine, audio, impact, signalChanged);
    else engine.setLoops([]);
  }
  impact(level: number) {
    if (this.needsEffects) this.playback.engine?.impact({ id: 'legacy-impact', material: 'metal', level });
  }
  effect(kind: 'click' | 'signal' | 'victory') {
    this.playback.effect(kind);
  }
  victory() {
    this.effect('victory');
  }
  private notify() {
    const value = `${this.status}:${this.saved}:${this.enabled}:${this.volume}:${this.preferences.effects}:${this.preferences.music}`;
    if (value === this.snapshot) return;
    this.snapshot = value;
    for (const listener of this.listeners) listener();
  }
  dispose() {
    this.listeners.clear();
    this.playback.dispose();
  }
}
