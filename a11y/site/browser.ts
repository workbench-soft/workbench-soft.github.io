import { afterAll, afterEach, beforeAll } from 'vitest';
import { chromium, type Browser, type Page } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { startSite } from './server';
import { siteBoundary, type Reply } from './boundary';

export function sitePage(colorScheme: 'light' | 'dark', width: number) {
  let browser: Browser | undefined;
  let site: Awaited<ReturnType<typeof startSite>> | undefined;
  let boundary: Awaited<ReturnType<typeof siteBoundary>> | undefined;
  let page: Page | undefined;
  beforeAll(async () => {
    site = await startSite();
    browser = await chromium.launch();
  });
  afterEach(async ({ task }) => {
    if (task.result?.state !== 'fail' || !page || page.isClosed()) return;
    await mkdir('artifacts/site-accessibility', { recursive: true });
    const title = `${task.suite?.name ?? 'site'}-${task.name}`.replace(/[^a-z0-9-]/gi, '-');
    await page.screenshot({ path: `artifacts/site-accessibility/${title}-${colorScheme}-${width}.png` });
  });
  afterAll(async () => {
    try {
      await boundary?.close();
    } finally {
      try {
        await browser?.close();
      } finally {
        await new Promise<void>((done, reject) => {
          if (!site) return done();
          site.server.close((error) => (error ? reject(error) : done()));
          site.server.closeAllConnections();
        });
      }
    }
  });
  return async (path = '/', reply: Reply = 'success') => {
    await boundary?.close();
    boundary = undefined;
    if (!site || !browser) throw new Error('Site fixture is not ready');
    const context = await browser.newContext({
      serviceWorkers: 'block',
      colorScheme,
      reducedMotion: 'reduce',
      viewport: { width, height: 900 },
    });
    try {
      page = await context.newPage();
      page.setDefaultTimeout(15_000);
      boundary = await siteBoundary(context, page, site.origin, reply);
    } catch (error) {
      await context.close();
      throw error;
    }
    await page.goto(site.origin + path);
    await page.locator('h1').first().waitFor();
    await page.waitForFunction(() => document.readyState === 'complete');
    return { page, boundary };
  };
}
