import { browserStorage } from './library-preferences.ts';
import { normalizeVolume } from './sound-preferences.ts';
import { readSoundPreferences, saveSoundSetting, type SoundChannel } from './sound-settings.ts';
import type { SoundEngine } from './sound-engine.ts';
import { createSoundEngine } from './sound-factory.ts';
import type { MachineSoundFrame } from '../shared/machine-sound-types.ts';

export class SoundEffects {
  readonly preferences = readSoundPreferences(browserStorage());
  private engine?: SoundEngine;
  private connected = false;
  private running = false;
  private foreground = true;
  private disposed = false;

  get enabled() {
    return this.preferences.enabled;
  }
  get volume() {
    return this.preferences.master;
  }

  toggle() {
    this.preferences.enabled = !this.enabled;
    saveSoundSetting(browserStorage(), 'enabled', this.enabled);
    if (this.enabled) this.unlock();
    else this.engine?.silence();
  }

  setVolume(value: number) {
    this.setLevel('master', value);
  }

  setLevel(channel: SoundChannel, value: number) {
    this.preferences[channel] = normalizeVolume(value);
    saveSoundSetting(browserStorage(), channel, this.preferences[channel]);
    this.engine?.setLevels(this.preferences);
  }

  unlock() {
    if (!this.audible() || !('AudioContext' in window)) return;
    this.engine ??= createSoundEngine();
    this.resume();
  }

  sync(connected: boolean, running: boolean) {
    this.connected = connected;
    this.running = connected && running;
    if (this.audible()) this.resume();
    else this.engine?.silence();
  }

  setForeground(visible: boolean) {
    this.foreground = visible;
    if (this.audible()) this.resume();
    else this.engine?.silence();
  }

  frame(audio: MachineSoundFrame | undefined, impact = 0, signalChanged = false) {
    if (!this.audible() || !this.running || !this.engine) return;
    this.engine.setLoops(audio?.loops ?? []);
    if (audio) for (const event of audio.impacts.slice(0, 3)) this.engine.impact(event);
    else this.impact(impact);
    if (signalChanged) this.effect('signal');
  }

  impact(level: number) {
    if (this.audible() && this.running) this.engine?.impact({ id: 'legacy-impact', material: 'metal', level });
  }

  effect(kind: 'click' | 'signal' | 'victory') {
    if (this.audible()) this.engine?.play(kind);
  }

  victory() {
    this.effect('victory');
  }

  dispose() {
    this.disposed = true;
    this.engine?.dispose();
    this.engine = undefined;
  }

  private audible() {
    return !this.disposed && this.enabled && this.connected && this.foreground;
  }

  private resume() {
    if (!this.engine) return;
    this.engine.setLevels(this.preferences);
    this.engine.setRunning(this.running);
    this.engine.wake();
  }
}
