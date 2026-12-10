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

// Cloudflare may briefly return 503 while a newly uploaded release propagates.
async function requestPublishedPage(origin: URL, path: string, deadline: number): Promise<Response> {
  let response = await request(origin, path);
  while (response.status === 503 && Date.now() + 1000 < deadline) {
    await delay(1000);
    response = await request(origin, path);
  }
  return response;
}

export async function verifyRelease(origin: URL, expected?: string) {
  if (expected) assert.match(expected, /^[a-f0-9]{40}$/);
  const deadline = Date.now() + 30000;
  for (;;) {
    const marker = await requestPublishedPage(origin, '/games/kinetic/release.json', deadline);
    assert.ok(marker.ok, 'Kinetic release marker HTTP ' + marker.status);
    const release = (await marker.json()) as { schemaVersion?: number; commit?: string | null };
    assert.equal(release.schemaVersion, 1);
    if (!expected || release.commit === expected) return release.commit ?? null;
    assert.ok(Date.now() < deadline, 'Deployed release marker does not match the build commit');
    await delay(1000);
  }
}

async function releaseHtml(origin: URL, release: string | null, path: string, waitMs: number) {
  const expected = kineticReleaseMeta(release);
  const deadline = Date.now() + waitMs;
  for (;;) {
    const page = await requestPublishedPage(origin, path, deadline);
    assert.ok(page.ok, 'Kinetic page HTTP ' + page.status + ': ' + path);
    assert.match(page.headers.get('content-type') ?? '', /text\/html/i);
    const html = await page.text();
    if (html.includes(expected)) return html;
    const observed = /<meta name="kinetic-release" content="([a-f0-9]{40}|local)">/.exec(html)?.[1];
    const mismatch = 'Kinetic HTML does not match the release marker: ' + path;
    const stamps = 'expected ' + release + ', observed ' + (observed ?? 'missing');
    assert.ok(observed && release && Date.now() < deadline, mismatch + ' (' + stamps + ')');
    await delay(1000);
  }
}

export async function verifyAssets(origin: URL, release: string | null, path = '/games/kinetic/', waitMs = 0) {
  const html = await releaseHtml(origin, release, path, waitMs);
  const assets = [...new Set(html.match(/\/games\/_astro\/[\w.-]+\.js(?=["'\s])/gi) ?? [])];
  assert.ok(assets.length, 'Page references a compiled JavaScript asset');
  for (const asset of assets) {
    const script = await request(origin, asset);
    assert.ok(script.ok, 'Compiled JavaScript HTTP ' + script.status + ': ' + asset);
    assert.match(script.headers.get('content-type') ?? '', /(?:java|ecma)script/i);
    assert.ok((await script.arrayBuffer()).byteLength > 0, 'Compiled JavaScript is nonempty');
  }
}

// The release marker and independently cached canonical HTML may converge at different times.
export async function verifyReleasePages(origin: URL, release: string | null) {
  await verifyAssets(origin, release, '/games/kinetic/', 30000);
  await verifyAssets(origin, release, '/games/kinetic-profile/', 30000);
  await verifyAssets(origin, release, '/games/kinetic-shared/', 30000);
}
