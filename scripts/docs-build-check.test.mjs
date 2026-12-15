import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { checkGuideBuild, checkGuidePage, guideUrl, languages } from './docs-build-check.mjs';

const languageLinks = (slug) => languages.map((lang) =>
  `<a href="${guideUrl(lang, slug)}">${lang}</a>`).join('');

function fixturePage(lang, slug, includeIndex = false) {
  return `<html><body>${languageLinks(slug)}${includeIndex ?
    `<a href="${guideUrl(lang, 'paint')}">Paint</a>` : ''}
    <a href="#first">First</a><a href="#second">Second</a>
    <h2 id="first">First</h2><h2 id="second">Second</h2>
    <img src="/_astro/example.png" alt="Example"></body></html>`;
}

test('verifies all built localized guides and flags missing pages and image assets', () => {
  const root = mkdtempSync(join(tmpdir(), 'docs-build-check-'));
  const source = join(root, 'src/pages');
  const dist = join(root, 'dist');
  try {
    mkdirSync(join(source, 'docs'), { recursive: true });
    writeFileSync(join(source, 'docs/paint.md'), '# Paint');
    for (const lang of languages) {
      for (const slug of ['index', 'paint']) {
        const file = join(dist, lang === 'en' ? '' : lang, 'docs',
          slug === 'index' ? '' : slug, 'index.html');
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, fixturePage(lang, slug, slug === 'index'));
      }
    }
    mkdirSync(join(dist, '_astro'));
    const asset = join(dist, '_astro/example.png');
    writeFileSync(asset, 'image fixture');
    assert.deepEqual(checkGuideBuild(source, dist), { pages: 18, errors: [] });
    unlinkSync(asset);
    assert.match(checkGuideBuild(source, dist).errors.join('\n'), /missing image/);
    const missing = join(dist, 'ru/docs/paint/index.html');
    unlinkSync(missing);
    assert.match(checkGuideBuild(source, dist).errors.join('\n'), /missing page \/ru\/docs\/paint\//);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('detects broken language and section links', () => {
  const html = fixturePage('en', 'paint').replace('href="/ja/docs/paint/"', 'href="/404/"')
    .replace('href="#second"', 'href="#bad"');
  const errors = checkGuidePage(html, { lang: 'en', slug: 'paint', slugs: ['paint'], distDir: '/tmp' });
  assert.ok(errors.some((error) => error.includes('language link /ja/docs/paint/')));
  assert.ok(errors.some((error) => error.includes('section link #second')));
});
