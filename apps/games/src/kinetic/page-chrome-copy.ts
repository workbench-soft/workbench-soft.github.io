import { defineCopy } from './i18n/define.ts';
import { applyDocumentLang, kineticLang } from './i18n/lang.ts';
import ru from './i18n/text/page-chrome/ru.ts';
import de from './i18n/text/page-chrome/de.ts';
import fr from './i18n/text/page-chrome/fr.ts';
import es from './i18n/text/page-chrome/es.ts';
import zh from './i18n/text/page-chrome/zh.ts';
import ja from './i18n/text/page-chrome/ja.ts';
import ko from './i18n/text/page-chrome/ko.ts';
import nb from './i18n/text/page-chrome/nb.ts';

const en = {
  home: 'Workbench Games home',
  help: 'Help',
  footer: 'WORKBENCH GAMES · KINETIC STUDIO',
  physics: 'SHARED PHYSICS / 60 HZ',
  profileTitle: 'Delete your Kinetic guest profile',
  profileIntro:
    'Request permanent deletion of your profile and its associated data without opening a workshop or installing the app.',
  profileDevice:
    'Use a device already connected to your profile, or enter a one-time transfer code from an authorized device.',
  lostAccess: 'Lost access to all devices?',
  contact: 'Contact',
  contactHelp: ' for help requesting removal. Never send a session cookie or transfer code by email.',
  privacy: 'Workbench Games privacy policy',
  openStudio: 'Open Kinetic Studio',
  sharedTitle: 'Shared mission',
  openFull: 'Open full workshop',
};

export type PageChromeText = typeof en;

/** Static header, footer and page text of the Kinetic pages; the HTML keeps English for crawlers. */
export const pageChromeCopy = defineCopy('page.chrome', en, { ru, de, fr, es, zh, ja, ko, nb });

type Key = keyof PageChromeText;

/** Static Astro chrome, not a Preact view: swaps `data-kt` text and `data-kt-title` titles into the page language. */
export function translatePage(root: ParentNode = document) {
  if (root === document) applyDocumentLang(kineticLang());
  const text = pageChromeCopy();
  for (const node of root.querySelectorAll<HTMLElement>('[data-kt]')) {
    const value = text[node.dataset.kt as Key];
    if (value) node.replaceChildren(value);
  }
  for (const node of root.querySelectorAll<HTMLElement>('[data-kt-title]')) {
    const value = text[node.dataset.ktTitle as Key];
    if (value) node.setAttribute('title', value);
  }
}
