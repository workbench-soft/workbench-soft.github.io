import { loadPlaylist, type SoundtrackMode } from './soundtrack-manifest.ts';

export class SoundtrackQueue {
  private list?: string[];
  private index = 0;
  readonly request = new AbortController();

  constructor(private readonly mode: SoundtrackMode) {}

  async next(context: AudioContext) {
    const { signal } = this.request;
    if (!this.list) {
      this.list = await loadPlaylist(this.mode, signal);
      this.index = Math.floor(Math.random() * this.list.length);
    }
    if (!this.list.length) return;
    const file = this.list[this.index++ % this.list.length]!;
    const response = await fetch(file, { signal });
    if (response.ok) return context.decodeAudioData(await response.arrayBuffer());
  }
}
