import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const telemetry = /cloudflareinsights\.com|\/cdn-cgi\/rum|sendBeacon\s*\(/i;
const digest = (value: string) => createHash('sha256').update(value).digest('hex');

export function assertAudioWorkerPrivacy(html: string, worker: string, readAsset: (path: string) => string) {
  assert.equal(telemetry.test(html), false, 'The controlled Kinetic HTML must not introduce telemetry');
  assert.equal(
    /<(?:script|link)\b[^>]*\b(?:src|href)\s*=\s*["']?(?:https?:)?\/\//i.test(html),
    false,
    'Controlled Kinetic HTML must not preload external scripts or resources',
  );
  assert.equal(telemetry.test(worker), false, 'The Kinetic worker must not introduce telemetry');
  const match = worker.match(/^const FILES = (\[[^\n]*\]);$/m);
  assert.ok(match, 'The built Kinetic worker must expose its generated asset allowlist');
  const assets: unknown = JSON.parse(match[1]!);
  assert.ok(Array.isArray(assets) && assets.length > 0);
  assert.ok(assets.includes('/games/kinetic/'));
  let scannedTextAssets = 0;
  for (const path of assets) {
    assert.ok(typeof path === 'string');
    if (path === '/games/kinetic/') continue;
    assert.match(
      path,
      /^\/games\/_astro\/[\w.-]+\.(?:js|css|woff2|png|webp|svg)$/,
      'Worker asset must stay in the generated local asset directory',
    );
    if (!/\.(?:js|css|svg)$/.test(path)) continue;
    assert.equal(telemetry.test(readAsset(path)), false, 'Controlled asset must not introduce telemetry: ' + path);
    scannedTextAssets++;
  }
  return { htmlSHA256: digest(html), workerSHA256: digest(worker), manifestAssets: assets.length, scannedTextAssets };
}

export function audioWorkerPrivacyAssets() {
  const directory = new URL('../dist/', import.meta.url);
  const read = (path: string) => readFileSync(new URL(path.replace(/^\//, ''), directory), 'utf8');
  return assertAudioWorkerPrivacy(read('/games/kinetic/index.html'), read('/games/kinetic/offline-worker.js'), read);
}
