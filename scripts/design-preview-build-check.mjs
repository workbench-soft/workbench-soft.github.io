import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { verifySnapshot } from '../src/data/design-system/verify.ts';

const folder = new URL('../src/data/design-system/', import.meta.url);
const read = (name) => readFileSync(new URL(name, folder), 'utf8');
const release = JSON.parse(read('preview/release.json'));
const snapshot = verifySnapshot(
  read('vendor/public-design-docs.json'),
  read('vendor/public-design-docs.manifest.json'),
);
const root = 'docs/design-system/catalog/';
const locales = ['', 'ru/', 'de/', 'fr/', 'es/', 'zh/', 'ja/', 'ko/', 'nb/'];
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');

export function checkPreviewAssets() {
  const archive = new URL(`../vendor/workbench-soft-web-ui-${release.version}.tgz`, import.meta.url);
  if (snapshot.sourceRevision !== release.sourceRevision || snapshot.reactPackage.version !== release.version) {
    throw new Error('Preview source does not match the catalog revision and package');
  }
  if (
    sha(readFileSync(archive)) !== release.packageSha256 ||
    sha(read('vendor/preview-tokens.css')) !== release.tokensSha256
  ) {
    throw new Error('Preview package or theme checksum mismatch');
  }
}

export function checkPreviewBuild(dist) {
  checkPreviewAssets();
  const index = JSON.parse(readFileSync(join(dist, root, 'previews.json'), 'utf8'));
  const markdown = readFileSync(join(dist, root, 'previews.md'), 'utf8');
  const errors = [];
  if (index.package.version !== release.version || index.sourceRevision !== release.sourceRevision) {
    errors.push('Preview discovery does not match the approved release');
  }
  const byId = new Map(index.previews.map((entry) => [entry.id, entry]));
  for (const component of snapshot.components.filter(({ react }) => react.length)) {
    const entry = byId.get(component.id);
    if (!entry || !markdown.includes(`(${entry.href})`)) {
      errors.push(`Missing preview discovery entry for ${component.id}`);
      continue;
    }
    const variants = component.variants
      .filter(({ platforms }) => platforms.some(({ platform, status }) => platform === 'web' && status !== 'planned'))
      .map(({ id }) => id);
    if (JSON.stringify(entry.variants) !== JSON.stringify(variants))
      errors.push(`Incorrect variants for ${component.id}`);
    for (const locale of locales) {
      const path = `${locale}${root}components/${component.id}/index.html`;
      const html = readFileSync(join(dist, path), 'utf8');
      const island = html.match(/<astro-island\b[^>]*component-url="(\/_astro\/[^"]+)"[^>]*client="visible"/)?.[1];
      if (!island || !existsSync(join(dist, island.slice(1)))) errors.push(`Missing preview client bundle in ${path}`);
      if (
        !html.includes(`data-preview-package="${release.version}"`) ||
        !html.includes(`data-preview="${component.id}"`)
      ) {
        errors.push(`Missing preview in ${path}`);
      }
    }
  }
  return errors;
}
