// Astro writes the pages to dist/games/. This adds the files that sit above them in dist/.
import { cpSync, readFileSync, writeFileSync } from 'node:fs';
import { BASE, DEFAULT_SITE } from '../src/shared/paths.ts';
import { writeOfflineWorker } from './kinetic-offline-assets.ts';
import { markKineticRelease } from './kinetic-release-markup.ts';
import { staticHeaders } from './kinetic-static-headers.ts';
import { builtScriptPolicy } from './kinetic-script-policy.ts';

// The production smoke compares the live static build with the deployed Games commit.
// Local builds have no release identity; do not invent one from a possibly dirty checkout.
const releaseCommit = process.env.GITHUB_SHA ?? null;
if (releaseCommit !== null && !/^[a-f0-9]{40}$/.test(releaseCommit)) throw Error('Invalid release commit');
writeFileSync('dist/games/kinetic/release.json', JSON.stringify({ schemaVersion: 1, commit: releaseCommit }) + '\n');
for (const page of ['kinetic', 'kinetic-profile', 'kinetic-shared']) {
  const path = 'dist/games/' + page + '/index.html';
  writeFileSync(path, markKineticRelease(readFileSync(path, 'utf8'), releaseCommit));
}

// Pages are final here, so the inline script hashes match what the Worker serves.
writeFileSync('dist/_headers', staticHeaders(builtScriptPolicy()));

// Crawlers read robots.txt at the domain root. Cloudflare adds its content signals above these lines.
const site = process.env.PUBLIC_SITE_URL ?? DEFAULT_SITE;
writeFileSync(
  'dist/robots.txt',
  `User-agent: *
Allow: /

Sitemap: ${site}${BASE}/sitemap-index.xml
`,
);

// The Android and iOS apps start at dist/index.html. On the web the Worker sends / to /games/ first.
writeFileSync(
  'dist/index.html',
  '<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=games/index.html"><title>Workbench Games</title>\n',
);

// Android App Links: the file proves the app may open /games/r/ links. It holds the Play app signing certificates.
cpSync('well-known', 'dist/.well-known', { recursive: true });
writeOfflineWorker();
