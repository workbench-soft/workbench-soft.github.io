import assert from 'node:assert/strict';
import type { BrowserContext, Page } from 'playwright';
import { builtAsset } from './assets.ts';
import type { PartyRoom } from './party-room.ts';
import { kineticRequest } from './kinetic-requests.ts';

export async function gameBoundary(context: BrowserContext, page: Page, origin: string, party?: PartyRoom) {
  const errors: string[] = [];
  let closing = false;
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('crash', () => errors.push('Renderer crashed'));
  page.on('console', (entry) => {
    if (entry.type() === 'error') errors.push(entry.text());
  });
  page.on('requestfailed', (request) => {
    if (!closing) errors.push(`${request.method()} ${request.url()}: ${request.failure()?.errorText}`);
  });
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(`HTTP ${response.status()}: ${response.url()}`);
  });
  page.on('popup', () => errors.push('Unexpected application popup'));
  page.on('dialog', (dialog) => {
    errors.push(`Unexpected ${dialog.type()} dialog: ${dialog.message()}`);
    void dialog.dismiss().catch((error: unknown) => errors.push(String(error)));
  });
  await context.route('**/*', async (route) => {
    const request = route.request(),
      url = new URL(request.url());
    try {
      assert.equal(url.origin, origin, 'Only the owned local Worker is allowed');
      if (party || !kineticRequest(request, url)) {
        assert.ok(['GET', 'HEAD'].includes(request.method()));
        assert.equal(request.postData(), null);
        assert.ok((await builtAsset(url)) || /^\/games\/r\/[A-HJ-NP-Z2-9]{6}$/.test(url.pathname), request.url());
      }
      await route.continue();
    } catch (error) {
      errors.push(String(error));
      await route.abort();
    }
  });
  await context.routeWebSocket('**/*', (socket) => {
    const url = new URL(socket.url());
    if (url.origin !== origin.replace(/^http/, 'ws') || url.search) {
      errors.push('Undeclared socket: ' + socket.url());
      socket.close();
      return;
    }
    if (party && url.pathname === party.path) party.connect(socket);
    else if (!party && /^\/games\/ws\/machine(?:-private)?\/[a-f0-9]{24}$/.test(url.pathname)) socket.connectToServer();
    else {
      errors.push('Undeclared socket: ' + socket.url());
      socket.close();
    }
  });
  return {
    errors,
    async close() {
      closing = true;
      await context.close();
      assert.deepEqual([...errors, ...(party?.errors ?? [])], []);
    },
  };
}
