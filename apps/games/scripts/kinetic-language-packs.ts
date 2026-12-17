import { languagePacks, librarySearchNames } from './kinetic-language-catalogues.ts';
import { stripCatalogues, stripLanguageRecords } from './kinetic-language-strip.ts';

const VIRTUAL = '\0kinetic-language/';
const MISSION_TEXT = /\/src\/shared\/(walled|walled3d|workshop|spatial-missions)\/text-\d+\.ts$/;
/** Shown while the language file is still loading. */
const KEEP = new Set(['kinetic.startup']);

type Context = { environment?: { name: string }; parse(code: string): unknown };
const asModule = (value: unknown) => `export default JSON.parse(${JSON.stringify(JSON.stringify(value))});`;
const browser = (context: Context) => context.environment?.name === 'client';

/**
 * Browser build only: writes one file per language and cuts the translations out of
 * the code. The dev server, the tests and the Worker keep reading the full catalogues.
 */
export function kineticLanguagePacks() {
  let packs: ReturnType<typeof languagePacks> | undefined;
  const loadPacks = () => (packs ??= languagePacks());
  return {
    name: 'kinetic-language-packs',
    apply: 'build' as const,
    resolveId: (id: string) => (id.startsWith('kinetic-language/') ? '\0' + id : undefined),
    async load(this: Context, id: string) {
      if (!browser(this)) return;
      const path = id.replaceAll('\\', '/');
      if (path.startsWith(VIRTUAL)) {
        const pack = [...(await loadPacks())].find(([lang]) => path === VIRTUAL + lang);
        return pack && asModule(pack[1]);
      }
      if (path.endsWith('/src/kinetic/i18n/search-names.ts')) return asModule(await librarySearchNames());
      if (!path.endsWith('/src/kinetic/i18n/pack-loaders.ts')) return;
      const loaders = [...(await loadPacks()).keys()].map(
        (lang) => `${lang}: () => import('kinetic-language/${lang}')`,
      );
      return `export const packLoaders = { ${loaders.join(', ')} };`;
    },
    async transform(this: Context, code: string, id: string) {
      if (!browser(this)) return;
      const path = id.replaceAll('\\', '/').split('?')[0]!;
      if (MISSION_TEXT.test(path)) return { code: stripLanguageRecords(code, this.parse(code)), map: null };
      if (path.includes('/src/kinetic/i18n/text/')) return { code, map: null, moduleSideEffects: false };
      if (!/-copy[^/]*\.ts$/.test(path) || !code.includes('defineCopy(')) return;
      const stripped = stripCatalogues(code, this.parse(code), KEEP);
      const [, known] = [...(await loadPacks())][0]!;
      const missing = stripped.names.filter((name) => !(name in known));
      if (missing.length) throw new Error('No language file holds ' + missing.join(', '));
      return { code: stripped.code, map: null };
    },
  };
}
