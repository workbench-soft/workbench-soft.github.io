import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import type { Browser } from 'playwright';
import { connected } from './kinetic-smoke-helpers.ts';
import { openPanel } from './kinetic-panel-smoke-support.ts';
import { installAudioProbe } from './kinetic-audio-probe.ts';
import { audioSnapshot } from './kinetic-audio-support.ts';
import { audioStatus } from './kinetic-audio-accessibility-support.ts';
import { audioQuietToggle } from './kinetic-audio-loading-toggle.ts';
import { audioPrivacyProof } from './kinetic-audio-privacy-proof.ts';

const engineChunk = (url: string) => /\/sound-engine\.[\w-]+\.js$/.test(new URL(url).pathname);

export async function audioLoading(browser: Browser, origin: string) {
  await audioQuietToggle(browser, origin);
  // Isolate document loading from the separate, intentional offline asset cache.
  const context = await browser.newContext({ serviceWorkers: 'block' });
  const requests: string[] = [],
    errors: string[] = [];
  try {
    await installAudioProbe(context);
    await context.addInitScript(() => localStorage.setItem('kinetic-sound', 'on'));
    const page = await context.newPage();
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('request', (request) => {
      if (engineChunk(request.url())) requests.push(request.url());
    });
    assert.equal((await page.goto(origin + '/games/kinetic/?new=1'))?.status(), 200);
    await connected(page);
    await audioStatus(page, 'waiting');
    assert.equal((await audioSnapshot(page)).contexts, 0, 'Remembered ON creates no context before a gesture');
    assert.deepEqual(requests, [], 'Initial document does not import the audio engine');
    const response = page.waitForResponse((item) => engineChunk(item.url()));
    await page.keyboard.press('Tab');
    const loaded = await response;
    assert.equal(loaded.status(), 200);
    await audioStatus(page, 'ready');
    const bytes = await loaded.body();
    await openPanel(page, 'inspector');
    await page.locator('#sound-preview').click();
    await page.locator('#sound').click();
    await audioStatus(page, 'off');
    await page.locator('#sound').click();
    await audioStatus(page, 'ready');
    assert.equal((await audioSnapshot(page)).contexts, 1, 'Repeated gestures reuse one context');
    assert.equal(requests.length, 1, 'Audio engine imports once for the page');
    assert.deepEqual(errors, []);
    const privacy = await audioPrivacyProof(page, origin);
    return {
      passed: true,
      privacy,
      rememberedOffInputs: ['held pointer', 'held Space'],
      engineRequestsBeforeGesture: 0,
      engineRequestsAfterRepeatedGestures: requests.length,
      chunk: new URL(loaded.url()).pathname,
      bytes: bytes.length,
      gzipBytes: gzipSync(bytes).length,
      sha256: createHash('sha256').update(bytes).digest('hex'),
      limits:
        'Document import measured with service workers blocked; offline preparation separately caches this chunk.',
    };
  } finally {
    await context.close();
  }
}
