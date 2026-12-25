import type { PaintLanguage } from './paint-language';
import { resultCopy, resultLocales } from './result-copy';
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

// The panel comes first, since "Color" is a setting there and a blend mode among the layers.
for (const area of ['panel', 'guide', 'action', 'file', 'layer'] as const)
  for (const [key, english] of Object.entries(en[area]))
    // A layer label such as "Select {0}" would swallow each sentence that starts the same way.
    if (area !== 'layer' || !english.includes('{0}'))
      learn(english, (text) => (text[area] as Record<string, string>)[key]);
for (const [key, english] of Object.entries(resultLocales.en))
  learn(english, () => resultCopy(uiLanguage())[key as keyof typeof resultLocales.en]);

// A sentence inside a message is a reason of the engine. Any other part is a number or a name of the person.
const reason = (part: string) => (part.endsWith('.') ? translate(part).text : part);

/** The engine writes in English. A known text comes back in the language of the editor, with its `lang`. */
export function translate(message: string): { text: string; lang: PaintLanguage } {
  const lang = uiLanguage();
  const known = exact.get(message);
  if (known) return { text: known(uiText()), lang };
  for (const [pattern, find] of patterns) {
    const found = pattern.exec(message);
    if (found) return { text: fill(find(uiText()), ...found.slice(1).map(reason)), lang };
  }
  return { text: message, lang: 'en' };
}
