import { h, render } from 'preact';
import type { EditorState } from './state.ts';
import { SoundSettings } from '../components/kinetic/SoundSettings.tsx';
import { el } from './dom.ts';

export function bindSound(s: EditorState) {
  const mount = el('sound-panel');
  const available = 'AudioContext' in window;
  const update = () =>
    render(
      h(SoundSettings, {
        enabled: s.sound.enabled,
        available,
        volume: s.sound.volume,
        onToggle: () => {
          s.sound.toggle();
          update();
        },
        onVolume: (volume) => {
          s.sound.setVolume(volume);
          update();
        },
      }),
      mount,
    );
  document.addEventListener('pointerdown', () => s.sound.unlock(), { passive: true });
  document.addEventListener('keydown', () => s.sound.unlock());
  update();
}
