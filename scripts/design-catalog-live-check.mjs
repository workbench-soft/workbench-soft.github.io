// Compares the live design catalog with the snapshot of this checkout, after a Pages deploy.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { verifySnapshot } from '../src/data/design-system/verify.ts';

const folder = new URL('../src/data/design-system/vendor/', import.meta.url);
const read = (name) => readFileSync(new URL(name, folder), 'utf8');
const root = 'docs/design-system/catalog/';
const locales = ['', 'ru/', 'de/', 'fr/', 'es/', 'zh/', 'ja/', 'ko/', 'nb/'];

async function text(url) {
  const response = await fetch(`${url}?check=${Date.now()}`, { signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.text();
}

export async function checkLive(snapshot, site, load = text) {
  const { sourceRevision, reactPackage, components } = snapshot;
  const [sample] = components.filter(({ react }) => react.length);
  const pages = locales.flatMap((locale) => [`${locale}${root}`, `${locale}${root}components/${sample.id}/`]);
  const checks = [
    [`${root}previews.json`, (body) => JSON.parse(body).sourceRevision === sourceRevision],
    [`${root}previews.json`, (body) => JSON.parse(body).package.version === reactPackage.version],
    [`${root}previews.md`, (body) => body.includes(sourceRevision)],
    ...pages.map((path) => [path, (body) => body.includes(`data-design-source="${sourceRevision}"`)]),
  ];
  const results = await Promise.all(
    checks.map(async ([path, matches]) => {
      try {
        return matches(await load(site + path)) ? [] : [`${path} shows another snapshot`];
      } catch (error) {
        return [`${path}: ${error.message}`];
      }
    }),
  );
  return results.flat();
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const snapshot = verifySnapshot(read('public-design-docs.json'), read('public-design-docs.manifest.json'));
  let errors = [];
  // The CDN can serve the older page for a while after a deploy.
  for (let attempt = 0; attempt < 10; attempt += 1) {
    errors = await checkLive(snapshot, 'https://workbench-soft.com/');
    if (!errors.length) break;
    await new Promise((resolve) => setTimeout(resolve, 30_000));
  }
  for (const error of errors) console.error(error);
  if (errors.length) process.exit(1);
  console.log(`The live catalog shows ${snapshot.sourceRevision} with Web UI ${snapshot.reactPackage.version}`);
}
