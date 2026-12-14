import { h, render } from 'preact';
import { KineticMainMenu } from '../components/kinetic/KineticMainMenu.tsx';
import { bindLanguageSetting } from './language-control.ts';
import { loadMissionText } from './mission-text.ts';
import { bindNativeShell } from './native-shell.ts';
import { mountSoundtrack } from './soundtrack-control.ts';

export async function mountMainMenu() {
  const root = document.getElementById('kinetic-main-menu');
  const lang = bindLanguageSetting();
  await loadMissionText(lang);
  if (!root?.dataset.editor) return;
  const editor = new URL(root.dataset.editor, location.origin);
  editor.searchParams.set('lang', lang);
  render(h(KineticMainMenu, { editor }), root);
  mountSoundtrack('menu', document.body);
  void bindNativeShell();
}
