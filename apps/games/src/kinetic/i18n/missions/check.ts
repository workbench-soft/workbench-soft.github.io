import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { LANGS, type Lang } from '../../../shared/langs.ts';
import type { MissionText } from './source.ts';

/** Languages whose mission text is complete. Each finished language joins here. */
export const COMPLETE_LANGS: readonly Lang[] = ['en', 'ru', 'de', 'fr', 'es'];

/** A set of catalogues: `client` ships to the browser, `final` stays in the Worker. */
export type MissionSet = { dir: string; source: () => MissionText };

const read = (file: string): MissionText => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {});
const write = (file: string, text: MissionText) => writeFileSync(file, JSON.stringify(text, null, 2) + '\n');
const holes = (text: string) => (text.match(/\{\w+\}/g) ?? []).toSorted().join(' ');
/** Text that reads the same in every language: numbers, placeholders and symbols. */
const neutral = (text: string) => !/\p{L}{2,}/u.test(text.replace(/\{\w+\}/g, ''));

/** Lists every gap: stale English, missing or extra keys, lost placeholders, untranslated text. */
export function missionTextIssues({ dir, source }: MissionSet, complete = COMPLETE_LANGS): string[] {
  const en = source();
  const issues: string[] = [];
  const saved = read(join(dir, 'en.json'));
  for (const key of new Set([...Object.keys(en), ...Object.keys(saved)])) {
    if (en[key] !== saved[key]) issues.push(`en ${key}: en.json is stale, run the script with --write`);
  }
  for (const lang of LANGS.filter((code) => code !== 'en')) {
    const text = read(join(dir, lang + '.json'));
    for (const [key, value] of Object.entries(text)) {
      if (!(key in en)) issues.push(`${lang} ${key}: no such English key`);
      else if (holes(value) !== holes(en[key]!)) issues.push(`${lang} ${key}: placeholders differ`);
      else if (!value.trim() || (value === en[key] && !neutral(value))) issues.push(`${lang} ${key}: untranslated`);
    }
    if (!complete.includes(lang)) continue;
    for (const key of Object.keys(en)) if (!(key in text)) issues.push(`${lang} ${key}: missing`);
  }
  return issues;
}

/** Rewrites en.json and drops translations whose English changed or vanished. */
export function writeMissionText({ dir, source }: MissionSet): number {
  const en = source();
  const old = read(join(dir, 'en.json'));
  let dropped = 0;
  for (const lang of LANGS.filter((code) => code !== 'en')) {
    const file = join(dir, lang + '.json');
    if (!existsSync(file)) continue;
    const text = read(file);
    const kept = Object.keys(en).filter((key) => key in text && old[key] === en[key]);
    dropped += Object.keys(text).length - kept.length;
    write(file, Object.fromEntries(kept.map((key) => [key, text[key]!])));
  }
  write(join(dir, 'en.json'), en);
  return dropped;
}
