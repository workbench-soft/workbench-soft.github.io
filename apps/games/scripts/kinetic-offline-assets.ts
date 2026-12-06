import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { offlineWorker } from './kinetic-offline-worker.ts';

export function writeOfflineWorker() {
  const files = readdirSync('dist/games/_astro').filter((name) => /\.(js|css|woff2|png|webp|svg)$/.test(name));
  const assets = ['/games/kinetic/', ...files.toSorted().map((name) => '/games/_astro/' + name)];
  const hash = createHash('sha256');
  let bytes = 0;
  for (const asset of assets) {
    const path = 'dist' + asset + (asset.endsWith('/') ? 'index.html' : '');
    bytes += statSync(path).size;
    hash.update(asset).update(readFileSync(path));
  }
  if (bytes > 32 * 1024 * 1024) throw Error('Offline assets exceed the 32 MB budget');
  const version = hash.digest('hex').slice(0, 20);
  const page = 'dist/games/kinetic/index.html';
  writeFileSync(
    page,
    readFileSync(page, 'utf8').replace('</head>', `<meta name="kinetic-offline-build" content="${version}"></head>`),
  );
  const source = offlineWorker(version, assets);
  writeFileSync('dist/games/kinetic/offline-worker.js', source);
}
