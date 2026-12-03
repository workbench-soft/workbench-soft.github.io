import type { EditorState } from './state.ts';
import { el, text } from './dom.ts';

export function bindSound(s: EditorState) {
  const button = el<HTMLButtonElement>('sound');
  const update = () => {
    button.setAttribute('aria-pressed', String(s.sound.enabled));
    text('sound', s.sound.enabled ? 'Sound effects: on' : 'Sound effects: off');
  };
  button.disabled = !('AudioContext' in window);
  button.addEventListener('click', () => {
    s.sound.toggle();
    update();
  });
  document.addEventListener('pointerdown', () => s.sound.unlock(), { passive: true });
  document.addEventListener('keydown', () => s.sound.unlock());
  update();
}
