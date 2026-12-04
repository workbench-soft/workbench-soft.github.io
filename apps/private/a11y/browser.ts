import { createServer, type Server } from 'node:http';
import { chromium, type Browser } from 'playwright';
import { beforeAll, afterAll } from 'vitest';
import { locales, type Lang } from '../../../src/i18n/locales.ts';
import { page as catalogPage } from '../src/page.ts';

export function createCatalogFixture() {
  let server: Server | undefined;
  let browser: Browser | undefined;
  let origin: string;

  beforeAll(async () => {
    server = createServer((request, response) => {
      const url = new URL(request.url ?? '/', 'http://localhost');
      const lang = url.searchParams.get('lang') ?? 'en';
      if (request.method !== 'GET' || url.pathname !== '/private/' || !locales.includes(lang as Lang)) {
        response.writeHead(404).end();
        return;
      }
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      response.end(catalogPage(lang as Lang, 'catalog-audit@example.test'));
    });
    await new Promise<void>((resolve, reject) => {
      server!.once('error', reject);
      server!.listen(0, '127.0.0.1', resolve);
    });
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Private fixture did not bind a port');
    origin = `http://127.0.0.1:${address.port}`;
    browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH });
  });

  afterAll(async () => {
    const cleanup = await Promise.allSettled([
      browser?.close(),
      server && new Promise<void>((resolve, reject) => server!.close((error) => (error ? reject(error) : resolve()))),
    ]);
    const failures = cleanup.filter((result) => result.status === 'rejected').map((result) => result.reason);
    if (failures.length) throw new AggregateError(failures, 'Private catalog fixture cleanup failed');
  });

  async function open(theme: 'light' | 'dark', lang: Lang = 'en', width = 1280) {
    if (!browser) throw new Error('Private fixture browser is not initialized');
    const context = await browser.newContext({
      colorScheme: theme,
      viewport: { width, height: width < 600 ? 844 : 900 },
      reducedMotion: 'reduce',
      serviceWorkers: 'block',
    });
    const page = await context.newPage();
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('crash', () => errors.push('Browser renderer crashed'));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('response', (response) => {
      if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
    });
    await context.route('**/*', async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.origin !== origin || request.method() !== 'GET' || url.pathname !== '/private/') {
        errors.push(`Unexpected request: ${request.method()} ${url.href}`);
        await route.abort('blockedbyclient');
        return;
      }
      await route.continue();
    });
    await context.routeWebSocket('**/*', async (socket) => {
      errors.push(`Unexpected WebSocket request: ${socket.url()}`);
      await socket.close();
    });
    try {
      await page.goto(`${origin}/private/?lang=${lang}`);
      await page.locator('article .download').first().waitFor();
      const style = await page.evaluate(() => ({
        background: getComputedStyle(document.body).backgroundColor,
        fontSize: getComputedStyle(document.body).fontSize,
      }));
      const expectedBackground = theme === 'dark' ? 'rgb(21, 21, 21)' : 'rgb(250, 250, 250)';
      if (style.background !== expectedBackground || style.fontSize !== '16px') {
        throw new Error(`Production catalog styles did not load: ${JSON.stringify(style)}`);
      }
      return { page, errors, close: () => context.close() };
    } catch (error) {
      try {
        await context.close();
      } catch (cleanupError) {
        throw new AggregateError([error, cleanupError], 'Private catalog setup and cleanup failed');
      }
      throw error;
    }
  }
  return { open };
}
