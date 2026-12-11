import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const page = readFileSync(new URL('./pages/404.astro', import.meta.url), 'utf8');

describe('not-found page heading', () => {
  it('provides a descriptive error heading using the existing translated title', () => {
    expect(page).toMatch(/<h1>404\s+<span>\{en\.notFound\.title\}<\/span><\/h1>/);
  });
});

describe('not-found page home link', () => {
  it('names both the studio and the home destination', () => {
    expect(page).toContain('href="/" aria-label={`Workbench Soft — ${en.notFound.home}`}');
  });

  it('keeps the language-specific recovery links and language metadata', () => {
    expect(page).toContain('locales.map');
    expect(page).toContain('<li lang={tags[l]}>');
    expect(page).toContain('<a href={pathOf(l)} hreflang={tags[l]}>');
    expect(page).toContain('{ui(l).notFound.home}');
  });
});
