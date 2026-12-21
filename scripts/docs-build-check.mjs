import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { checkPreviewBuild } from './design-preview-build-check.mjs';
import { checkCatalogBuild } from './design-catalog-build-check.mjs';

export const languages = ['en', 'ru', 'de', 'fr', 'es', 'zh', 'ja', 'ko', 'nb'];
export const guideUrl = (lang, slug) => `/${lang === 'en' ? '' : `${lang}/`}docs/${slug === 'index' ? '' : `${slug}/`}`;

export function checkGuidePage(html, { lang, slug, slugs, distDir }) {
  const errors = [];
  const links = new Set([...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map((m) => m[1]));
  for (const locale of languages) {
    const url = guideUrl(locale, slug);
    if (!links.has(url)) errors.push(`missing language link ${url}`);
  }
  if (slug === 'index') {
    for (const guide of slugs) {
      const url = guideUrl(lang, guide);
      if (!links.has(url)) errors.push(`missing guide index link ${url}`);
    }
  }
  const sections = [...html.matchAll(/<h[23]\b[^>]*\bid="([^"]+)"/g)]
    .map((match) => match[1])
    .filter((id) => id !== 'guide-screenshots');
  if (sections.length > 1) {
    for (const id of sections) {
      if (!links.has(`#${id}`)) errors.push(`missing section link #${id}`);
    }
  }
  for (const [, raw] of html.matchAll(/<img\b[^>]*\bsrc="(\/[^"]+)"/g)) {
    const src = decodeURIComponent(raw.split(/[?#]/)[0]);
    if (!existsSync(join(distDir, src.slice(1)))) errors.push(`missing image ${src}`);
  }
  return errors;
}

export function checkGuideBuild(sourceDir = 'src/pages', distDir = 'dist') {
  const slugs = readdirSync(join(sourceDir, 'docs'))
    .filter((file) => file.endsWith('.md') && file !== 'index.md')
    .map((file) => file.slice(0, -3));
  const errors = [];
  for (const lang of languages) {
    for (const slug of ['index', ...slugs]) {
      const file = join(distDir, lang === 'en' ? '' : lang, 'docs', slug === 'index' ? '' : slug, 'index.html');
      if (!existsSync(file)) {
        errors.push(`missing page ${guideUrl(lang, slug)}`);
        continue;
      }
      for (const error of checkGuidePage(readFileSync(file, 'utf8'), { lang, slug, slugs, distDir })) {
        errors.push(`${guideUrl(lang, slug)}: ${error}`);
      }
    }
  }
  return { pages: languages.length * (slugs.length + 1), errors };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const guides = checkGuideBuild();
  const catalog = checkCatalogBuild('dist');
  const pages = guides.pages + catalog.pages;
  const errors = [...guides.errors, ...catalog.errors, ...checkPreviewBuild('dist')];
  for (const error of errors) console.error(error);
  if (errors.length) process.exitCode = 1;
  else console.log(`Verified ${pages} built documentation pages and their internal links/assets.`);
}
