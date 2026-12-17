import { parseAst } from 'vitest/node';
import { describe, expect, it } from 'vitest';
import { KINETIC_LANGS } from '../src/kinetic/i18n/lang.ts';
import { languagePacks, librarySearchNames } from './kinetic-language-catalogues.ts';
import { stripCatalogues, stripLanguageRecords } from './kinetic-language-strip.ts';

const program = (code: string) => parseAst(code);

describe('language files of the browser build', () => {
  it('cuts the translations and leaves the rest of the module', () => {
    const code = "import ru from './ru.ts';\nexport const copy = defineCopy('a.b', en, { ru, de });\nconst after = 1;";
    const out = stripCatalogues(code, program(code), new Set());
    expect(out.names).toEqual(['a.b']);
    expect(out.code).toBe(code.replace(', { ru, de }', ''));
  });

  it('keeps a catalogue that shows before a language file loads', () => {
    const code = "defineCopy('kinetic.startup', en, { ru });";
    expect(stripCatalogues(code, program(code), new Set(['kinetic.startup']))).toEqual({ code, names: [] });
  });

  it('refuses a catalogue it cannot name', () => {
    const code = 'defineCopy(name, en, { ru });';
    expect(() => stripCatalogues(code, program(code), new Set())).toThrow('literal name');
  });

  it('keeps only English in a 9-language record and leaves other objects alone', () => {
    const record = KINETIC_LANGS.map((lang) => `${lang}: ['${lang}']`).join(', ');
    const code = `const text = { ${record} }; const pair = { en: 1, ru: 2 };`;
    expect(stripLanguageRecords(code, program(code))).toBe("const text = {en: ['en']}; const pair = { en: 1, ru: 2 };");
  });

  it('writes every catalogue of each language as plain data', async () => {
    const packs = await languagePacks();
    expect([...packs.keys()]).toEqual(KINETIC_LANGS.filter((lang) => lang !== 'en'));
    for (const pack of packs.values()) {
      expect(Object.keys(pack).length).toBeGreaterThan(140);
      // JSON would drop a function or an undefined value without a word.
      expect(JSON.parse(JSON.stringify(pack))).toEqual(pack);
    }
  }, 60_000);

  it('lists a name for every part', async () => {
    expect((await librarySearchNames()).shortBeam).toContain('короткая балка');
  }, 60_000);
});
