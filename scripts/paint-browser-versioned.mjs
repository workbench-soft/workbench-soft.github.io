import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { startService } from '../apps/paint/test/helpers.mjs';
import { startPaintServer } from './paint-browser-server.mjs';
import { authorizedPage, shareRoom, joinRoom, roomInvite } from './paint-browser-authenticated-ui.mjs';
import { prepareVersionedProject } from './paint-browser-versioned-project.mjs';
import { sameSource, snapshot, source } from './paint-browser-versioned-utils.mjs';
import { verifyVersionedLayers, verifyVersionedObjects } from './paint-browser-versioned-tools.mjs';
import { verifyVersionedSelection } from './paint-browser-versioned-selection.mjs';
import { verifyVersionedMaskedResult } from './paint-browser-versioned-results.mjs';
import { installVersionedWorkers } from './paint-browser-versioned-workers.mjs';
import { verifyVersionedGenerations } from './paint-browser-versioned-generations.mjs';
import { verifyVersionedStaleResult } from './paint-browser-versioned-recovery.mjs';

export async function verifyVersionedPaint(browser, url) {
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
  const service = await startService({ origin: new URL(url).origin }),
    serviceOrigin = (await service.runtime.ready).origin;
  const contexts = [],
    errors = [];
  let phase = 'startup';
  const client = async () => {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      acceptDownloads: true,
      serviceWorkers: 'block',
    });
    contexts.push(context);
    await installVersionedWorkers(context, url);
    await context.route('https://paint-sync.workbench-soft.com/**', (route) => route.abort());
    return authorizedPage(context, url, content, serviceOrigin, errors);
  };
  try {
    const owner = await client();
    phase = 'local styled text and retained import';
    await prepareVersionedProject(owner);
    phase = 'share versioned project';
    await shareRoom(owner, { expectedLayers: 3 });
    assert.equal((await snapshot(owner)).documentVersion, 2);
    const invitation = await roomInvite(owner, 'editor'),
      editor = await client();
    phase = 'join with immutable originals';
    await joinRoom(editor, invitation, 'Second editor');
    await sameSource(owner, editor);
    phase = 'layer lifecycle, properties and ordering';
    await verifyVersionedLayers(owner, editor);
    phase = 'editable text, rasterization and retained-source transform';
    await verifyVersionedObjects(owner, editor);
    phase = 'selection copy, Smart move and clone';
    await verifyVersionedSelection(owner, editor);
    phase = 'cropped masked result with deterministic worker';
    await verifyVersionedMaskedResult(owner, editor);
    assert.equal((await source(owner)).layers.length, 4);
    console.log('Versioned Paint: layer, object, selection and masked-result integration passed');
    phase = 'checkpoint, stale offline generation, fresh reload and dimension replacement';
    await verifyVersionedGenerations({ owner, editor, content, serviceOrigin });
    console.log(
      'Versioned Paint: checkpoints, old-epoch quarantine, explicit reopen and resized generation reload passed',
    );
    phase = 'stale immutable-result rejection and export-only recovery';
    await verifyVersionedStaleResult({ owner, editor, content, serviceOrigin });
    assert.deepEqual(errors, [], 'Versioned collaboration has no uncaught browser errors');
    console.log(
      'Versioned Paint: actual UI/service metadata, layer lifecycle, local history, immutable masked results, generations and rejected-result recovery passed (AI workers are deterministic integration fixtures)',
    );
  } catch (error) {
    const diagnostics = await Promise.all(
      contexts
        .flatMap((context) => context.pages())
        .map(async (page) => {
          return page
            .evaluate(() => ({
              status: window.paintAuthorized?.status(),
              controls: window.paintAuthorized?.controls(),
              editor: document.querySelector('#status')?.textContent,
              errors: [...document.querySelectorAll('[role=alert]')].map((node) => node.textContent),
            }))
            .catch(() => null);
        }),
    );
    throw new Error(
      `Versioned Paint failed during ${phase}: ${JSON.stringify(diagnostics)}${errors.length ? '; ' + errors.join('; ') : ''}`,
      { cause: error },
    );
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
    await service.close();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const require = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json')),
    { chromium } = require('playwright');
  const { server, url } = await startPaintServer(),
    browser = await chromium.launch({ headless: true });
  try {
    await verifyVersionedPaint(browser, url);
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
}
