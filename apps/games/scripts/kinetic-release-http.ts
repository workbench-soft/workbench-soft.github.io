import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { kineticReleaseMeta } from './kinetic-release-markup.ts';

function request(origin: URL, path: string) {
  return fetch(new URL(path, origin), {
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(10000),
  });
}

export async function verifyRelease(origin: URL, expected?: string) {
  if (expected) assert.match(expected, /^[a-f0-9]{40}$/);
  const deadline = Date.now() + 30000;
  for (;;) {
    const marker = await request(origin, '/games/kinetic/release.json');
    assert.ok(marker.ok, 'Kinetic release marker HTTP ' + marker.status);
    const release = (await marker.json()) as { schemaVersion?: number; commit?: string | null };
    assert.equal(release.schemaVersion, 1);
    if (!expected || release.commit === expected) return release.commit ?? null;
    assert.ok(Date.now() < deadline, 'Deployed release marker does not match the build commit');
    await delay(1000);
  }
}

export async function verifyAssets(origin: URL, release: string | null, path = '/games/kinetic/') {
  const page = await request(origin, path);
  assert.ok(page.ok, 'Kinetic page HTTP ' + page.status + ': ' + path);
  assert.match(page.headers.get('content-type') ?? '', /text\/html/i);
  const html = await page.text();
  assert.ok(html.includes(kineticReleaseMeta(release)), 'Kinetic HTML does not match the release marker');
  const assets = [...new Set(html.match(/\/games\/_astro\/[\w.-]+\.js(?=["'\s])/gi) ?? [])];
  assert.ok(assets.length, 'Page references a compiled JavaScript asset');
  for (const asset of assets) {
    const script = await request(origin, asset);
    assert.ok(script.ok, 'Compiled JavaScript HTTP ' + script.status + ': ' + asset);
    assert.match(script.headers.get('content-type') ?? '', /(?:java|ecma)script/i);
    assert.ok((await script.arrayBuffer()).byteLength > 0, 'Compiled JavaScript is nonempty');
  }
}
