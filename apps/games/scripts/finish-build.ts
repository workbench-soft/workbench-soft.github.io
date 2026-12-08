// Astro writes the pages to dist/games/. This adds the files that sit above them in dist/.
import { cpSync, readFileSync, writeFileSync } from 'node:fs';
import { BASE, DEFAULT_SITE } from '../src/shared/paths.ts';
import { writeOfflineWorker } from './kinetic-offline-assets.ts';
import { markKineticRelease } from './kinetic-release-markup.ts';

// The production smoke compares the live static build with the deployed Games commit.
// Local builds have no release identity; do not invent one from a possibly dirty checkout.
const releaseCommit = process.env.GITHUB_SHA ?? null;
if (releaseCommit !== null && !/^[a-f0-9]{40}$/.test(releaseCommit)) throw Error('Invalid release commit');
writeFileSync('dist/games/kinetic/release.json', JSON.stringify({ schemaVersion: 1, commit: releaseCommit }) + '\n');
for (const page of ['kinetic', 'kinetic-profile', 'kinetic-shared']) {
  const path = 'dist/games/' + page + '/index.html';
  writeFileSync(path, markKineticRelease(readFileSync(path, 'utf8'), releaseCommit));
}

// Cache rules for the Worker's static files. Built assets carry a hash in the name, so they never go stale.
writeFileSync(
  'dist/_headers',
  `/games/_astro/*
  Cache-Control: public, max-age=31536000, immutable

/games/kinetic/
  Cache-Control: no-cache, must-revalidate

/games/kinetic-profile/
  Cache-Control: no-cache, must-revalidate
  Referrer-Policy: no-referrer

/games/kinetic-shared/
  Cache-Control: no-cache, must-revalidate
  Referrer-Policy: no-referrer

/games/kinetic/release.json
  Cache-Control: no-store

/games/kinetic/offline-worker.js
  Cache-Control: no-cache

/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(self), geolocation=()
`,
);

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
