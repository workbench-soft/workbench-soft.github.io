import assert from 'node:assert/strict';
import type { Browser, Page } from 'playwright';
import { localReady } from './kinetic-local-project-support.ts';
import { closePanels, openPanel, panelExpanded } from './kinetic-panel-smoke-support.ts';
import { connected } from './kinetic-smoke-helpers.ts';

const SAVED = 'All local edits confirmed by the room.';
const SAVING = 'Saving edit — awaiting confirmation…';
const WAITING = 'Pending edit retained — waiting for synchronization.';

/** getByRole finds only what a screen reader can reach, so a status in a closed panel does not count. */
const announced = (page: Page, text: string) => page.getByRole('status').filter({ hasText: text }).waitFor();

async function openWorkshop(page: Page, origin: string) {
  await page.goto(origin + '/games/kinetic/');
  await page.locator('[data-menu-mode="workshop"]').click();
  await page.locator('#board').waitFor();
}

async function placeBall(page: Page) {
  await openPanel(page, 'library');
  await page.locator('[data-kind="ball"]').click();
  await closePanels(page);
  await page.locator('#quick-place').click();
}

async function roomSaves(page: Page, origin: string) {
  let dropReceipts = true;
  let cut = false;
  const sockets: { close: () => Promise<void> }[] = [];
  await page.routeWebSocket(/\/games\/ws\/machine/, (socket) => {
    if (cut) return void socket.close();
    sockets.push(socket);
    const server = socket.connectToServer();
    server.onMessage((message) => {
      if (!dropReceipts || JSON.parse(String(message)).t !== 'edit-ack') socket.send(message);
    });
  });
  await openWorkshop(page, origin);
  await connected(page);
  await announced(page, SAVED);
  await panelExpanded(page, 'inspector', false);
  await placeBall(page);
  await announced(page, SAVING);
  cut = true;
  await Promise.all(sockets.map((socket) => socket.close()));
  await announced(page, WAITING);
  cut = dropReceipts = false;
  await announced(page, SAVED);
  await openPanel(page, 'inspector');
  assert.equal(await page.locator('#save-status').innerText(), SAVED, 'The inspector shows the same words');
  assert.equal(await page.getByRole('status').filter({ hasText: SAVED }).count(), 1, 'One region speaks, not two');
}

async function localSaves(page: Page, origin: string) {
  await page.addInitScript(() => Object.defineProperty(navigator, 'onLine', { get: () => false }));
  await openWorkshop(page, origin);
  await localReady(page);
  await panelExpanded(page, 'inspector', false);
  await announced(page, 'Project saved on this device.');
}

/** U01, PRG04: a phone with the inspector closed still announces the save status. */
export async function saveAnnounceSmoke(browser: Browser, origin: string) {
  await Promise.all(
    [roomSaves, localSaves].map(async (check) => {
      const context = await browser.newContext({
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      });
      try {
        await check(await context.newPage(), origin);
      } finally {
        await context.close();
      }
    }),
  );
  console.log('PRG04 save status announced with the inspector closed');
}
