import type { SoundPreferences } from './sound-settings.ts';
import type { SoundRuntimeState, SoundStatus } from './sound-status.ts';

export class SoundConditions {
  connected = false;
  running = false;
  foreground = true;
  disposed = false;
  constructor(private readonly levels: SoundPreferences) {}

  get available() {
    return typeof window.AudioContext === 'function';
  }
  get allowed() {
    return !this.disposed && this.levels.enabled && this.connected && this.foreground;
  }
  status(runtime: SoundRuntimeState): SoundStatus {
    if (!this.available) return 'unavailable';
    if (!this.levels.enabled) return 'off';
    if (!this.connected) return 'disconnected';
    if (!this.foreground) return 'hidden';
    return runtime;
  }
  needsEffects(runtime: SoundRuntimeState) {
    return this.allowed && this.running && runtime === 'ready' && this.levels.master > 0 && this.levels.effects > 0;
  }
  sync(connected: boolean, running: boolean) {
    running = connected && running;
    if (this.connected === connected && this.running === running) return false;
    this.connected = connected;
    this.running = running;
    return true;
  }
}
