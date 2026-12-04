import { h, render } from 'preact';
import type { EditorState } from './state.ts';
import { SoundSettings } from '../components/kinetic/SoundSettings.tsx';
import { el } from './dom.ts';
import { bindSoundLifecycle } from './sound-lifecycle.ts';

export function bindSound(s: EditorState) {
  const mount = el('sound-panel');
  const available = 'AudioContext' in window;
  const update = () =>
    render(
      h(SoundSettings, {
        enabled: s.sound.enabled,
        available,
        levels: s.sound.preferences,
        onToggle: () => {
          s.sound.toggle();
          s.sound.effect('click');
          update();
        },
        onLevel: (channel, volume) => {
          s.sound.setLevel(channel, volume);
          update();
        },
      }),
      mount,
    );
  bindSoundLifecycle(s.sound, () => render(null, mount));
  update();
}
