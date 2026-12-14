import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { startService } from '../apps/paint/test/helpers.mjs';
import { authorizedPage, shareRoom } from './paint-browser-authenticated-ui.mjs';
import { installVersionedWorkers } from './paint-browser-versioned-workers.mjs';

export async function versionedHarness(browser, url, enableV3 = false) {
  const require = createRequire(import.meta.url),
    astro = createRequire(require.resolve('astro/package.json'));
  const vite = createRequire(astro.resolve('vite/package.json')),
    { build } = vite('esbuild');
  const compiled = await build({
    entryPoints: ['scripts/paint-browser-authenticated-fixture.mjs'],
    bundle: true,
    platform: 'browser',
    format: 'iife',
    jsx: 'automatic',
    write: false,
  });
  const content = compiled.outputFiles[0].text;
  const service = await startService({
    origin: new URL(url).origin,
    enableV3,
    enableV3Generations: enableV3,
  });
  const serviceOrigin = (await service.runtime.ready).origin;
  const contexts = [],
    errors = [];
  const client = async ({
    viewport = { width: 1280, height: 900 },
    hasTouch = false,
    testUpscale = false,
    joinOnly = false,
    automatic = false,
  } = {}) => {
    const context = await browser.newContext({
      viewport,
      hasTouch,
      acceptDownloads: true,
      serviceWorkers: 'block',
    });
    contexts.push(context);
    if (!enableV3 || testUpscale) await installVersionedWorkers(context, url);
    await context.route('https://paint-sync.workbench-soft.com/**', (route) => route.abort());
    return authorizedPage(context, url, content, serviceOrigin, errors, joinOnly ? 'join-only' : enableV3, automatic);
  };
  return {
    service,
    serviceOrigin,
    content,
    contexts,
    errors,
    client,
    async dispose() {
      await Promise.all(contexts.map((context) => context.close()));
      await service.close();
    },
  };
}

export async function verifyV2DefaultInV3Harness(client) {
  const page = await client({ joinOnly: true });
  try {
    await shareRoom(page);
    assert.equal(await page.evaluate(() => window.paintAuthorized.controls().documentVersion), 2);
  } finally {
    await page.context().close();
  }
}
