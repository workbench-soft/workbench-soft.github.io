import { start } from './editor.ts';
import { bindLanguageSetting } from './language-control.ts';
import { mountFeedback } from './feedback-ui.ts';
import { mountPanels } from './panel-ui.ts';
import { bindNativeShell } from './native-shell.ts';
import { kineticLang } from './i18n/lang.ts';
import { loadMissionText } from './mission-text.ts';
import { translatePage } from './page-chrome-copy.ts';

export async function mountWorkshop() {
  const template = document.getElementById('kinetic-workshop-template');
  if (!(template instanceof HTMLTemplateElement)) return;
  await loadMissionText(kineticLang());
  document.body.classList.remove('kinetic-menu-page');
  document.body.classList.toggle('kinetic-focused', new URL(location.href).searchParams.get('layout') === 'focus');
  document.body.replaceChildren(template.content);
  mountPanels();
  bindLanguageSetting();
  translatePage();
  mountFeedback();
  start();
  void bindNativeShell();
}
