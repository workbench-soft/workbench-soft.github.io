import type { Page } from 'playwright';
import ru from '../src/kinetic/i18n/text/feedback/ru.ts';
import de from '../src/kinetic/i18n/text/feedback/de.ts';
import fr from '../src/kinetic/i18n/text/feedback/fr.ts';
import es from '../src/kinetic/i18n/text/feedback/es.ts';
import zh from '../src/kinetic/i18n/text/feedback/zh.ts';
import ja from '../src/kinetic/i18n/text/feedback/ja.ts';
import ko from '../src/kinetic/i18n/text/feedback/ko.ts';
import nb from '../src/kinetic/i18n/text/feedback/nb.ts';

/** The room status text once connected, by language: `#status` follows the page locale. */
export const CONNECTED_TEXT: Record<string, string> = {
  en: 'Connected',
  ...Object.fromEntries(
    Object.entries({ ru, de, fr, es, zh, ja, ko, nb }).map(([lang, copy]) => [lang, copy.connected]),
  ),
};

/** Waits until `#status` shows the connected text in the page locale. */
export const connected = (page: Page) =>
  page.waitForFunction(
    (texts) => document.getElementById('status')?.textContent === (texts[navigator.language.slice(0, 2)] ?? texts.en),
    CONNECTED_TEXT,
  );
