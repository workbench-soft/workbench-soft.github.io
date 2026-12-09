import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { verifyGenerationRecovery } from './paint-browser-generation-recovery.mjs';
import { verifyGenerationManagement } from './paint-browser-generation-management.mjs';
import { verifyGenerationDrafts } from './paint-browser-generation-drafts.mjs';
import { verifyGenerationFeedback } from './paint-browser-generation-feedback.mjs';
import { verifyV3GenerationManagement } from './paint-browser-generation-v3.mjs';
import { verifyHistoricalGenerationOpening } from './paint-browser-generation-historical.mjs';

export async function verifyGenerationControls(browser) {
  const require = createRequire(import.meta.url);
  const astro = createRequire(require.resolve('astro/package.json'));
  const vite = createRequire(astro.resolve('vite/package.json'));
  const { build } = vite('esbuild');
  const result = await build({
    entryPoints: ['scripts/paint-browser-generations-fixture.mjs'],
    bundle: true,
    platform: 'browser',
    format: 'iife',
    jsx: 'automatic',
    write: false,
  });
  const tools = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'));
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.setDefaultTimeout(10000);
  try {
    await page.setContent(
      '<!doctype html><html lang="en"><head><title>Paint version UI test</title></head><body><header></header><main><button id="stage">Artwork canvas</button></main></body></html>',
    );
    await page.addStyleTag({
      content: await readFile(new URL('../public/paint/styles/paint.css', import.meta.url), 'utf8'),
    });
    await page.addScriptTag({ content: result.outputFiles[0].text });
    await page.addScriptTag({ path: tools.resolve('axe-core/axe.min.js') });
    await page.getByRole('button', { name: 'Saved shared projects' }).waitFor();
    await verifyGenerationFeedback(page);
    await verifyGenerationRecovery(page);
    await verifyGenerationManagement(page);
    await verifyGenerationDrafts(page);
    await verifyV3GenerationManagement(page);
    await verifyHistoricalGenerationOpening(page);
    assert.deepEqual(errors, []);
    await page.evaluate(() => window.paintGenerations.dispose());
    console.log(
      'Generation UI passed: explicit fresh open, separate original/candidate exports, exact-retry and discard confirmations, no stale-queue retry, role gates, checkpoint/restore/delete confirmations, mobile layout, keyboard focus and accessibility (presentation fixture only).',
    );
  } finally {
    await page.close();
  }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const tools = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'));
  const browser = await tools('playwright').chromium.launch({ headless: true });
  try {
    await verifyGenerationControls(browser);
  } finally {
    await browser.close();
  }
}
