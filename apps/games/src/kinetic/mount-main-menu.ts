import { h, render } from 'preact';
import { KineticMainMenu } from '../components/kinetic/KineticMainMenu.tsx';
import { bindLanguageSetting } from './language-control.ts';
import { chosenLang } from './i18n/lang.ts';
import { loadMissionText } from './mission-text.ts';
import { bindNativeShell } from './native-shell.ts';
import { mountSoundtrack } from './soundtrack-control.ts';
import { loadMissionData } from './mission-data.ts';

export async function mountMainMenu() {
  const root = document.getElementById('kinetic-main-menu');
  const lang = bindLanguageSetting();
  // The menu lists missions, so it waits for them as for its language. A failure shows the startup Reload.
  await Promise.all([loadMissionText(lang), loadMissionData()]);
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
  mountSoundtrack('menu', document.body);
  void bindNativeShell();
}
