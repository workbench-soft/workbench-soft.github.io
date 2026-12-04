import type { BrowserContext, Page } from 'playwright';
import { localService } from './services';

export async function guardBrowser(context: BrowserContext, page: Page, address: string, errors: string[]) {
  const origin = new URL(address).origin;
  await context.route('**/*', async (route) => {
    const request = route.request();
    if (new URL(request.url()).origin === origin) {
      if (await localService(route, errors)) return;
      if (['GET', 'HEAD'].includes(request.method())) return route.continue();
    }
    errors.push('Unexpected request: ' + request.method() + ' ' + request.url());
    await route.abort('blockedbyclient');
  });
  await context.routeWebSocket('**', (socket) => {
    errors.push('Unexpected WebSocket: ' + socket.url());
    socket.close();
  });
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('crash', () => errors.push('Browser renderer crashed'));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('requestfailed', (request) => errors.push(request.url() + ': ' + request.failure()?.errorText));
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(response.status() + ' ' + response.url());
  });
}
