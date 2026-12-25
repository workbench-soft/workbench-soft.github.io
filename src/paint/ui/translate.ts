import type { PaintLanguage } from './paint-language';
import { resultCopy, resultLocales } from './result-copy';
import { engineFaults, roomFault } from './engine-faults';
import { en, type UiText } from './text/en';
import { fill, uiLanguage, uiText } from './ui-text';

type Find = (text: UiText) => string;

const exact = new Map<string, Find>();
const patterns: [RegExp, Find][] = [];
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function learn(english: string, find: Find) {
  if (!english.includes('{0}')) {
    if (!exact.has(english)) exact.set(english, find);
  } else
    patterns.push([
      new RegExp(
        '^' +
          english
            .split(/\{\d\}/)
            .map(escape)
            .join('(.+)') +
          '$',
      ),
      find,
    ]);
}

// The engine says these. The panel comes first, since "Color" is a setting there and a blend mode among the layers.
const spoken = ['panel', 'guide', 'action', 'file', 'inpaint', 'job', 'fault', 'versions'] as const;
const labels = ['layer', 'dialog', 'keys', 'upscale', 'room', 'people'] as const;
for (const area of [...spoken, ...labels])
  for (const [key, english] of Object.entries(en[area]))
    // A label such as "Select {0}" would swallow each sentence that starts the same way.
    if (!labels.some((label) => label === area) || !english.includes('{0}'))
      learn(english, (text) => (text[area] as Record<string, string>)[key]);
for (const [key, english] of Object.entries(resultLocales.en))
  learn(english, () => resultCopy(uiLanguage())[key as keyof typeof resultLocales.en]);

for (const [english, find] of Object.entries(engineFaults)) learn(english, find);

const models = [en.job.photo, en.job.general, en.job.runtime, en.job.disk];
// A sentence or a model inside a message comes from the engine. Any other part is a number or a name of the person.
const reason = (part: string) => (part.endsWith('.') || models.includes(part) ? translate(part).text : part);

// "models 12 MB · runtime 3 MB ready" is a list. Each part is a known text or a size.
function translateList(message: string) {
  const parts = message.split(' · ').map((part) => ({ part, ...translate(part) }));
  const known = parts.every(
    ({ part, lang }) => lang !== 'en' || /^[\d\s.,×→/%]+(px|[KMG]?i?B)?( \/ [\d.]+ [KMG]?i?B)?$/.test(part),
  );
  return known && parts.map(({ text }) => text).join(' · ');
}

/** The engine writes in English. A known text comes back in the language of the editor, with its `lang`. */
export function translate(message: string): { text: string; lang: PaintLanguage } {
  const lang = uiLanguage();
  if (lang === 'en') return { text: message, lang };
  const known = exact.get(message);
  if (known) return { text: known(uiText()), lang };
  const list = message.includes(' · ') && translateList(message);
  if (list) return { text: list, lang };
  for (const [pattern, find] of patterns) {
    const found = pattern.exec(message);
    if (found) return { text: fill(find(uiText()), ...found.slice(1).map(reason)), lang };
  }
  const fault = roomFault(message);
  return fault ? { text: fault(uiText()), lang } : { text: message, lang: 'en' };
}
