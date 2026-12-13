import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/custom-errors/en.ts';
import ru from './i18n/text/custom-errors/ru.ts';
import de from './i18n/text/custom-errors/de.ts';
import fr from './i18n/text/custom-errors/fr.ts';
import es from './i18n/text/custom-errors/es.ts';
import zh from './i18n/text/custom-errors/zh.ts';
import ja from './i18n/text/custom-errors/ja.ts';
import ko from './i18n/text/custom-errors/ko.ts';
import nb from './i18n/text/custom-errors/nb.ts';
import { customErrorCode } from '../shared/machine-custom-error.ts';
import { objectiveErrorText } from './custom-objective-copy.ts';
import { localRunIssue } from './terrain-reason.ts';

// Failures of custom missions, their sharing and the community, by stable code.
export const customErrorCopy = defineCopy('custom.errors', en, { ru, de, fr, es, zh, ja, ko, nb });

/**
 * Text a person reads for a caught failure. Custom, objective and terrain codes map to the
 * person's language; text from other validators passes through, and a non-Error value gets the
 * generic line.
 */
export function customErrorText(cause: unknown, locale?: string): string {
  const copy = customErrorCopy(locale);
  if (!(cause instanceof Error)) return copy.generic;
  const code = customErrorCode(cause.message);
  if (code) return copy.codes[code];
  if (cause.message.startsWith('custom-objective:')) return objectiveErrorText(cause.message, locale);
  return localRunIssue(cause.message, -1, locale) || copy.generic;
}
