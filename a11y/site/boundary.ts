import { expect } from 'vitest';
import type { BrowserContext, Page } from 'playwright';
import { email } from '../../src/data/studio';
import { verifyFormRequest } from './form-request';

export type Reply = 'success' | 'rejected' | 'malformed' | 'pending';
export async function siteBoundary(context: BrowserContext, page: Page, origin: string, reply: Reply) {
  const errors: string[] = [];
  const expected: string[] = [];
  const requests: unknown[] = [];
  const tasks: Promise<void>[] = [];
  let closed = false;
  let release = () => {};
  const pending = new Promise<void>((done) => {
    release = done;
  });
  const endpoint = `https://formsubmit.co/ajax/${email}`;
  await context.route('**/*', async (route) => {
    const request = route.request();
    if (new URL(request.url()).origin === origin && ['GET', 'HEAD'].includes(request.method())) return route.continue();
    if (request.url() !== endpoint || request.method() !== 'POST') {
      errors.push('Unexpected request: ' + request.method() + ' ' + request.url());
      return route.abort('blockedbyclient');
    }
    const task = (async () => {
      requests.push(await verifyFormRequest(request, origin));
      if (reply === 'pending') await pending;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: reply === 'malformed' ? 'invalid-json' : JSON.stringify({ success: reply !== 'rejected' }),
      });
    })();
    tasks.push(task);
    try {
      await task;
    } catch (error) {
      errors.push(String(error));
      await route.abort('failed');
    }
  });
  await context.routeWebSocket('**', (socket) => {
    errors.push('Unexpected WebSocket: ' + socket.url());
    socket.close();
  });
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('crash', () => errors.push('Browser renderer crashed'));
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    const controlled =
      reply === 'rejected'
        ? message.text().startsWith('Order failed Error: {"success":false}')
        : reply === 'malformed' && /^Order failed SyntaxError:.*invalid-json/.test(message.text());
    if (controlled && requests.length === 1 && message.location().url.startsWith(origin + '/'))
      expected.push(message.text());
    else errors.push(message.text());
  });
  page.on('requestfailed', (request) => errors.push(request.url() + ': ' + request.failure()?.errorText));
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(response.status() + ' ' + response.url());
  });
  return {
    release,
    requests,
    async close() {
      if (closed) return;
      closed = true;
      release();
      try {
        await Promise.all(tasks);
        await page.waitForLoadState('networkidle');
      } finally {
        await context.close();
      }
      expect(errors, 'Unexpected traffic, missing resources and browser failures').toEqual([]);
      expect(expected.length).toBe(['rejected', 'malformed'].includes(reply) ? requests.length : 0);
    },
  };
}
