import { defineCopy, fill } from './i18n/define.ts';
import { lineageLangs } from './i18n/custom-lineage-langs.ts';

const en = {
  open: 'Open this mission’s private draft file to start a new version',
  previous: 'New version of revision: {id}',
  earlier: 'Replaces your earlier revision: {name}',
};
export type LineageText = { [K in keyof typeof en]: string };

const resolve = defineCopy('custom-lineage', en, lineageLangs);

/** Text for new versions of an author's own revisions. */
export function lineageCopy(locale?: string) {
  const text = resolve(locale);
  return { ...text, format: (label: keyof LineageText, values: Record<string, string>) => fill(text[label], values) };
}
