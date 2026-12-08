import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { openPanel } from './kinetic-panel-smoke-support.ts';
import { until } from './kinetic-smoke-helpers.ts';
import type { EditEnvelope } from '../src/shared/machine-edit-envelope.ts';

export async function conflictSmoke(page: Page) {
  const browser = page.context().browser()!;
  const context = await browser.newContext();
  const peerContext = await browser.newContext();
  const guest = await context.newPage();
  const peer = await peerContext.newPage();
  let original: EditEnvelope | undefined;
  let release: (() => void) | undefined;
  let revision = -1;
  const sent: EditEnvelope[] = [];
  try {
    await guest.routeWebSocket('**/games/ws/machine/*', (socket) => {
      const server = socket.connectToServer();
      socket.onMessage((message) => {
        const value = JSON.parse(String(message));
        if (value.t === 'edit-command') {
          sent.push(value);
          if (!original) {
            original = value;
            release = () => server.send(message);
            return;
          }
        }
        server.send(message);
      });
      server.onMessage((message) => {
        const value = JSON.parse(String(message));
        if (value.t === 'state') revision = value.rev;
        socket.send(message);
      });
    });
    const url = new URL(page.url());
    url.search = '?new=1';
    url.hash = '';
    await guest.goto(url.href);
    await guest.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
    await peer.goto(guest.url());
    await peer.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
    await openPanel(guest, 'library');
    await guest.locator('[data-kind="hamster"]').click();
    await openPanel(guest, 'inspector');
    await guest.locator('#place-center').click();
    await guest.locator('#save-status[data-status="saving"]').waitFor();
    await until(() => !!original && !!release, 'The first edit envelope was intercepted');
    assert.ok(original && release);
    await peer.locator('#reset').click();
    const expectedRev = original.expectedRev;
    await until(() => revision > expectedRev, 'The competing reset was published');
    assert.ok(revision > original.expectedRev);
    release();
    await guest.locator('#save-status[data-status="conflict"]').waitFor();
    await guest.reload();
    await guest.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
    await openPanel(guest, 'inspector');
    await guest.locator('#rejected-edits-panel').getByText('Saved rejected edits', { exact: true }).click();
    await guest.getByRole('button', { name: 'Load saved edits' }).click();
    await guest.getByLabel('Choose saved edit').selectOption(original.commandId);
    guest.once('dialog', (dialog) => void dialog.accept());
    await guest.getByRole('button', { name: 'Review and retry edit' }).click();
    await guest.locator('#save-status[data-status="saved"]').waitFor();
    await peer.waitForFunction(() => document.getElementById('count')?.textContent === '1 / 1');
    assert.equal(sent.length, 2);
    assert.notEqual(sent[1].commandId, original.commandId);
    assert.ok(sent[1].expectedRev > original.expectedRev);
    assert.deepEqual(sent[1].edit, original.edit);
  } finally {
    await context.close();
    await peerContext.close();
  }
}
