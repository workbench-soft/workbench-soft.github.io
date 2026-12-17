import { kineticLang, type KineticLang } from './lang.ts';
import { packText } from './packs.ts';

/** English fixes the shape; every other language takes the same type, so a gap fails `tsc`. */
export type Catalogue<T> = Record<KineticLang, T>;

type Widen<T> = T extends string
  ? string
  : T extends (...args: infer A) => infer R
    ? (...args: A) => Widen<R>
    : T extends readonly (infer U)[]
      ? readonly Widen<U>[]
      : T extends object
        ? { [K in keyof T]: Widen<T[K]> }
        : T;

const registry = new Map<string, Catalogue<unknown>>();

/** Every catalogue defined so far, for the sync test. */
export const registeredCatalogues = (): ReadonlyMap<string, Catalogue<unknown>> => registry;

/**
 * Registers a 9-language catalogue under a unique name and returns a resolver.
 * The resolver takes an optional locale and returns `{ lang, ...strings }`.
 * The browser build removes `rest` and reads the language file that the page loaded.
 */
export function defineCopy<const T extends object>(name: string, en: T, rest: Omit<Catalogue<Widen<T>>, 'en'>) {
  const catalogue = { en, ...rest } as Catalogue<Widen<T>>;
  registry.set(name, catalogue);
  type Resolved = Widen<T> & { lang: KineticLang };
  // Library tiles resolve copy hundreds of times a render; each language is copied once.
  const resolved: Partial<Record<KineticLang, Resolved>> = {};
  const resolve = (locale?: string): Resolved => {
    const lang = kineticLang(locale);
    if (resolved[lang]) return resolved[lang];
    const text = catalogue[lang] ?? (packText(lang, name) as Widen<T> | undefined);
    // Text without its language reads as English, so plural forms and `lang` stay right.
    if (!text) return resolve('en');
    return (resolved[lang] = Object.freeze({ lang, ...text }) as Resolved);
  };
  return resolve;
}

/** Replaces `{name}` placeholders. Unknown names stay visible so tests catch them. */
export function fill(text: string, vars: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));
}

/** Plural category for a count in a language, through the platform rules. */
export function pluralOf(lang: KineticLang, count: number): Intl.LDMLPluralRule {
  return new Intl.PluralRules(lang === 'nb' ? 'nb' : lang).select(count);
}
