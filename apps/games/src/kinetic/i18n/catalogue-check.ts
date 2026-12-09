import type { KineticLang } from './lang.ts';

/** Words that stay in Latin script in every language. */
const KEEP = /^(Kinetic( Studio)?|Workbench( Games)?|NVDA|VoiceOver|TalkBack|OK|URL|JSON|ID|PNG|GLB|X|Y)$/;
const PLACEHOLDER = /\{(\w+)\}/g;
const SAMPLE_ARGS = [2, 3, 4, 5];

const placeholders = (text: string) =>
  [...text.matchAll(PLACEHOLDER)]
    .map((m) => m[1])
    .toSorted()
    .join(',');

/** English left as is: a sentence anywhere, or a long word in a non-Latin language. */
function untranslated(lang: KineticLang, en: string, text: string): boolean {
  if (lang === 'en' || text !== en || KEEP.test(en.trim())) return false;
  if (/\b[A-Za-z]+\s+[a-z]{4,}/.test(en)) return true;
  return ['ru', 'zh', 'ja', 'ko'].includes(lang) && /[a-z]{4,}/.test(en);
}

function call(fn: unknown): unknown {
  try {
    return (fn as (...args: unknown[]) => unknown)(...SAMPLE_ARGS);
  } catch {
    return undefined;
  }
}

/** Lists each way `other` differs in shape from English, by path. */
export function compareCatalogue(lang: KineticLang, en: unknown, other: unknown, path = ''): string[] {
  const at = path || '(root)';
  if (typeof en !== typeof other || Array.isArray(en) !== Array.isArray(other)) return [`${at}: kind differs`];
  if (typeof en === 'string') {
    const text = other as string;
    if (!text.trim()) return [`${at}: empty`];
    if (placeholders(en) !== placeholders(text)) return [`${at}: placeholders differ`];
    return untranslated(lang, en, text) ? [`${at}: English text left`] : [];
  }
  if (typeof en === 'function') {
    const fn = other as (...args: unknown[]) => unknown;
    if (en.length !== fn.length) return [`${at}: arity differs`];
    const want = call(en);
    return want === undefined ? [] : compareCatalogue(lang, want, call(fn), `${at}()`);
  }
  if (Array.isArray(en)) {
    const list = other as unknown[];
    if (en.length !== list.length) return [`${at}: length ${list.length}, English ${en.length}`];
    return en.flatMap((item, i) => compareCatalogue(lang, item, list[i], `${path}[${i}]`));
  }
  if (en && typeof en === 'object') {
    const a = Object.keys(en).toSorted();
    const b = Object.keys(other as object).toSorted();
    if (a.join() !== b.join()) return [`${at}: keys differ (${a.filter((k) => !b.includes(k)).join(', ')})`];
    return a.flatMap((key) =>
      compareCatalogue(lang, (en as never)[key], (other as never)[key], path ? `${path}.${key}` : key),
    );
  }
  return en === other || typeof en === 'number' || typeof en === 'boolean' ? [] : [`${at}: value differs`];
}
