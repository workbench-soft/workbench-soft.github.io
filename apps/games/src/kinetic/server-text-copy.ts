import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/server/en.ts';
import ru from './i18n/text/server/ru.ts';
import de from './i18n/text/server/de.ts';
import fr from './i18n/text/server/fr.ts';
import es from './i18n/text/server/es.ts';
import zh from './i18n/text/server/zh.ts';
import ja from './i18n/text/server/ja.ts';
import ko from './i18n/text/server/ko.ts';
import nb from './i18n/text/server/nb.ts';

/** A stable code the Worker sends beside its English text. */
export type ServerTextCode = keyof typeof en;

export const serverTextCopy = defineCopy('server.text', en, { ru, de, fr, es, zh, ja, ko, nb });

const isCode = (value: unknown): value is ServerTextCode => typeof value === 'string' && Object.hasOwn(en, value);

/** The code whose English text the Worker sent, for clients that only get the text. */
export function serverTextCode(text: string | undefined): ServerTextCode | undefined {
  const trimmed = text?.trim();
  return (Object.keys(en) as ServerTextCode[]).find((code) => en[code] === trimmed);
}

/**
 * Text from the Worker in the person's language: the code wins, then the known
 * English text. Unknown text shows a translated fallback and goes to the log.
 */
export function serverText(text: string | undefined, code?: unknown, locale?: string): string {
  const known = knownServerText(text, code, locale);
  if (known !== undefined) return known;
  console.debug('Kinetic server text without a translation', text);
  return serverTextCopy(locale).fallback;
}

/** The translation of a code or known English text, or undefined for other text. */
export function knownServerText(text: string | undefined, code?: unknown, locale?: string): string | undefined {
  const key = isCode(code) ? code : serverTextCode(text);
  return key && serverTextCopy(locale)[key];
}
