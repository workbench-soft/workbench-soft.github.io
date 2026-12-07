import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { openPanel } from './kinetic-panel-smoke-support.ts';
import type { EditEnvelope } from '../src/shared/machine-edit-envelope.ts';

export async function outboxSmoke(page: Page) {
  const context = await page.context().browser()!.newContext();
  const guest = await context.newPage();
  const sent: EditEnvelope[] = [];
  let dropped = false;
  try {
    await guest.routeWebSocket('**/games/ws/machine/*', (socket) => {
      const server = socket.connectToServer();
      socket.onMessage((message) => {
        const value = JSON.parse(String(message));
        if (value.t === 'edit-command') sent.push(value);
        server.send(message);
      });
      server.onMessage((message) => {
        const value = JSON.parse(String(message));
        if (value.t === 'edit-ack' && !dropped) {
          dropped = true;
          return;
        }
        socket.send(message);
      });
    });
    const url = new URL(page.url());
    url.search = '?new=1';
    url.hash = '';
    await guest.goto(url.href);
    await guest.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
    await openPanel(guest, 'library');
    await guest.locator('[data-kind="hamster"]').click();
    await openPanel(guest, 'inspector');
    await guest.locator('#place-center').click();
    await guest.waitForFunction(() => document.getElementById('count')?.textContent === '1 / 1');
    await guest.locator('#save-status[data-status="saving"]').waitFor();
    assert.ok(dropped, 'The first durable receipt was deliberately dropped');
    assert.equal(sent.length, 1);
    const original = sent[0];
    await guest.reload();
    await guest.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
    await guest.waitForFunction(async () => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open('kinetic-outbox-v1');
        request.addEventListener('success', () => resolve(request.result), { once: true });
        request.addEventListener('error', () => reject(request.error), { once: true });
      });
      try {
        return await new Promise<boolean>((resolve, reject) => {
          const request = db.transaction('pending', 'readonly').objectStore('pending').count();
          request.addEventListener('success', () => resolve(request.result === 0), { once: true });
          request.addEventListener('error', () => reject(request.error), { once: true });
        });
      } finally {
        db.close();
      }
    });
    await guest.locator('#save-status[data-status="saved"]').waitFor();
    assert.ok(sent.length >= 2, 'Reload replayed the original saved envelope');
    for (const command of sent) assert.deepEqual(command, original);
    assert.equal(await guest.locator('#count').textContent(), '1 / 1');
  } finally {
    await context.close();
  }
}
