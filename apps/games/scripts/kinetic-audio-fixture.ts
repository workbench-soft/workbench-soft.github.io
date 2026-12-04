import assert from 'node:assert/strict';
import type { Page, WebSocketRoute } from 'playwright';
import { clearWorkshop, place } from './kinetic-smoke-helpers.ts';

export async function audioFixture(page: Page) {
  page.once('dialog', (dialog) => void dialog.accept());
  await page.locator('#level').selectOption('-1');
  await clearWorkshop(page);
  await place(page, 'wheel', 'Motor wheel', 200, 150);
  await place(page, 'fan', 'Air blower', 450, 150);
  await place(page, 'hamster', 'Hamster wheel', 200, 450);
  await place(page, 'conveyor', 'Conveyor belt', 650, 450);
  assert.equal(await page.locator('#sound').getAttribute('aria-pressed'), 'false');
}

export async function audioConnection(page: Page) {
  let blocked = false;
  let client: WebSocketRoute | undefined;
  let server: WebSocketRoute | undefined;
  await page.routeWebSocket('**/games/ws/machine/*', (socket) => {
    if (blocked) {
      socket.close({ code: 1000 });
      return;
    }
    client = socket;
    server = socket.connectToServer();
  });
  return {
    disconnect() {
      blocked = true;
      client?.close({ code: 1000 });
      server?.close({ code: 1000 });
    },
    reconnect() {
      blocked = false;
    },
  };
}
