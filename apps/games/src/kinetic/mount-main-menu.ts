import { h, render } from 'preact';
import { KineticMainMenu } from '../components/kinetic/KineticMainMenu.tsx';
import { bindLanguageSetting } from './language-control.ts';
import { chosenLang } from './i18n/lang.ts';
import { bindNativeShell } from './native-shell.ts';
import { mountSoundtrack } from './soundtrack-control.ts';

export async function mountMainMenu() {
  const root = document.getElementById('kinetic-main-menu');
  bindLanguageSetting();
  if (!root?.dataset.editor) return;
  const editor = new URL(root.dataset.editor, location.origin);
  editor.searchParams.set('lang', chosenLang());
  // Mount into an empty root rather than reconciling the static Astro startup markup.
  const startup = Array.from(root.childNodes);
  root.replaceChildren();
  try {
    render(h(KineticMainMenu, { editor }), root);
  } catch (error) {
    root.replaceChildren(...startup);
    throw error;
  }
  const sound = root.querySelector<HTMLElement>('#menu-sound');
  if (sound) mountSoundtrack('menu', sound);
  void bindNativeShell();
}
