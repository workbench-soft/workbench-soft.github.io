import { h, render } from 'preact';
import type { EditorState } from './state.ts';
import { SoundSettings } from '../components/kinetic/SoundSettings.tsx';
import { el } from './dom.ts';
import { bindSoundLifecycle } from './sound-lifecycle.ts';
import { mountSoundtrack } from './soundtrack-control.ts';

export function bindSound(s: EditorState) {
  const mount = el('sound-panel');
  const header = document.querySelector<HTMLElement>('header .session');
  if (header) mountSoundtrack('workshop', header, s.sound);
  const update = () => {
    const retryFocused = document.activeElement?.id === 'sound-retry';
    render(
      h(SoundSettings, {
        enabled: s.sound.enabled,
        available: s.sound.available,
        status: s.sound.status,
        saved: s.sound.saved,
        levels: s.sound.preferences,
        onToggle: () => s.sound.toggle(),
        onLevel: (channel, volume) => s.sound.setLevel(channel, volume),
        onRetry: () => s.sound.retry(),
        onPreview: () => s.sound.preview(),
      }),
      mount,
    );
    if (retryFocused && !document.getElementById('sound-retry')) el('sound').focus();
  };
  const unsubscribe = s.sound.subscribe(update);
  bindSoundLifecycle(s.sound, () => {
    unsubscribe();
    render(null, mount);
  });
  update();
}
