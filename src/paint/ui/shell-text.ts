import type { PaletteTool } from './palette-copy-en';
import { toolNames } from '../engine/tool-presentation';
import { toolTitle } from './tool-title';
import { translate } from './translate';
import { uiLanguage, uiText } from './ui-text';

const tools = new Map(Object.entries(toolNames).map(([tool, name]) => [name, tool as PaletteTool]));
const shellText = (text: string) => {
  const tool = tools.get(text);
  return tool ? toolTitle(tool, text) : translate(text).text;
};

function translateLabels(element: Element) {
  for (const name of ['aria-label', 'title']) {
    const label = element.getAttribute(name);
    if (label && shellText(label) !== label) element.setAttribute(name, shellText(label));
  }
}

function translateTexts(root: Element) {
  const nodes = root.ownerDocument.createTreeWalker(root, 4);
  while (nodes.nextNode()) {
    const node = nodes.currentNode as Text;
    const text = node.data.trim().replace(/\s+/g, ' ');
    const known = text && shellText(text);
    if (known && known !== text) node.data = known;
  }
}

// The engine writes in English after each command, so the text changes right behind it.
function follow(root: Element | null, view: Window & typeof globalThis) {
  if (!root) return;
  const update = () => {
    translateTexts(root);
    for (const element of [root, ...root.querySelectorAll('[aria-label], [title]')]) translateLabels(element);
  };
  root.setAttribute('lang', uiLanguage());
  update();
  new view.MutationObserver(update).observe(root, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['aria-label', 'title'],
  });
}

/** The canvas and the list of shortcuts are plain HTML that the engine owns. React draws the other parts. */
export function installShellText(doc: Document, view: Window & typeof globalThis) {
  if (uiLanguage() === 'en') return;
  for (const id of ['viewport', 'shortcutHelpButton', 'shortcutHelpPanel']) follow(doc.getElementById(id), view);
  const { dialog } = uiText();
  doc.getElementById('image')?.setAttribute('aria-label', dialog.artwork);
  // The browser draws this question itself, so its text changes on the way there.
  const ask = view.confirm.bind(view);
  view.confirm = (message) => ask(translate(message ?? '').text);
}
