import type { BrowserContext, Page } from 'playwright';
import { catalogOrigin } from './server.ts';

/** Records page errors and failed responses. */
export function watchPage(page: Page, errors: string[]) {
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('crash', () => errors.push('Browser renderer crashed'));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
  });
}

/** Lets through only the catalog page of the loopback server. */
export async function ownNetwork(context: BrowserContext, errors: string[]) {
  await context.route('**/*', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin !== catalogOrigin() || request.method() !== 'GET' || url.pathname !== '/private/') {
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
}
