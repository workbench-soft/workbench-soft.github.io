import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/run-issue/en.ts';
import ru from './i18n/text/run-issue/ru.ts';
import de from './i18n/text/run-issue/de.ts';
import fr from './i18n/text/run-issue/fr.ts';
import es from './i18n/text/run-issue/es.ts';
import zh from './i18n/text/run-issue/zh.ts';
import ja from './i18n/text/run-issue/ja.ts';
import ko from './i18n/text/run-issue/ko.ts';
import nb from './i18n/text/run-issue/nb.ts';

/** A stable code for each run issue the shared validators return. */
export type RunIssueCode = keyof typeof en;

export const runIssueCopy = defineCopy('run.issue', en, { ru, de, fr, es, zh, ja, ko, nb });

/** The run issue in the person's language, or undefined for text that isn't a known run issue. */
export function knownRunIssue(issue: string, locale?: string): string | undefined {
  const code = (Object.keys(en) as RunIssueCode[]).find((key) => en[key] === issue);
  return code && runIssueCopy(locale)[code];
}
