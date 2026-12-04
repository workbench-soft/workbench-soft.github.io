import { afterAll, afterEach, beforeAll, expect } from 'vitest';
import { mkdir } from 'node:fs/promises';
import { chromium, type Browser, type BrowserContext } from 'playwright';
import { startPaintServer } from '../../scripts/paint-browser-server.mjs';
import { guardBrowser } from './guard';

export function paintPage(colorScheme: 'light' | 'dark', width = 1280) {
  let browser: Browser | undefined;
  let context: BrowserContext | undefined;
  let server: Awaited<ReturnType<typeof startPaintServer>> | undefined;
  const errors: string[] = [];

  beforeAll(async () => {
    server = await startPaintServer();
    browser = await chromium.launch();
  });
  afterEach(async ({ task }) => {
    if (task.result?.state !== 'fail') return;
    await mkdir('artifacts/paint-accessibility', { recursive: true });
    for (const page of context?.pages() ?? []) {
      if (!page.isClosed())
        await page.screenshot({ path: `artifacts/paint-accessibility/${colorScheme}-${width}.png` });
    }
  });
  afterAll(async () => {
    try {
      await context?.close();
    } finally {
      try {
        await browser?.close();
      } finally {
        await new Promise<void>((resolve, reject) => {
          if (!server) return resolve();
          server.server.close((error) => (error ? reject(error) : resolve()));
          server.server.closeAllConnections();
        });
      }
    }
    expect(errors, 'All owned browser contexts and requests').toEqual([]);
  });

  return async () => {
    await context?.close();
    if (!browser || !server) throw new Error('Paint fixture is not ready');
    context = await browser.newContext({
      colorScheme,
      serviceWorkers: 'block',
      reducedMotion: 'reduce',
      viewport: { width, height: 900 },
    });
    const page = await context.newPage();
    page.setDefaultTimeout(15_000);
    await guardBrowser(context, page, server.url, errors);
    await page.goto(server.url);
    await page.locator('#layerList .layer-row').first().waitFor();
    return page;
  };
}
