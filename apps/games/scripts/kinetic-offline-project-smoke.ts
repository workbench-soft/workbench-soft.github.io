import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { openPanel } from './kinetic-panel-smoke-support.ts';
import { localCheckpoint, localReady, locallySaved } from './kinetic-offline-project-support.ts';
import { offlineVictorySmoke } from './kinetic-offline-victory-smoke.ts';

export async function offlineProjectSmoke(page: Page) {
  const size = page.viewportSize() ?? { width: 1280, height: 800 };
  const context = await page
    .context()
    .browser()!
    .newContext({ viewport: size, isMobile: size.width < 600, hasTouch: size.width < 600 });
  try {
    const workshop = await context.newPage();
    const sockets: string[] = [];
    const errors: string[] = [];
    workshop.on('websocket', (socket) => sockets.push(socket.url()));
    workshop.on('pageerror', (error) => errors.push(error.message));
    await workshop.goto(new URL('/games/kinetic/?draft=invalid', page.url()).href);
    await openPanel(workshop, 'inspector');
    const projects = workshop.locator('#local-drafts-panel');
    await projects.locator('summary').click();
    await projects.getByRole('button', { name: 'New local sandbox', exact: true }).click();
    await localReady(workshop);
    await workshop.locator('[data-offline-ready="true"]').waitFor({ state: 'attached', timeout: 45000 });
    const address = workshop.url();
    await workshop.locator('#play').click();
    await workshop.waitForFunction(() => document.getElementById('mode')?.textContent === 'RUNNING');
    await workshop.waitForTimeout(300);
    if (await workshop.locator('#pause').isEnabled()) await workshop.locator('#pause').click();
    await locallySaved(workshop);
    const saved = await localCheckpoint(workshop);
    assert.ok(saved.tick > 0 && saved.elapsedMs > 0);
    await context.setOffline(true);
    await workshop.reload();
    await localReady(workshop);
    assert.equal(workshop.url(), address);
    assert.equal(await workshop.locator('#mode').textContent(), 'PAUSED');
    assert.deepEqual(await localCheckpoint(workshop), saved);
    await workshop.locator('#play').click();
    await workshop.waitForTimeout(300);
    if (await workshop.locator('#pause').isEnabled()) await workshop.locator('#pause').click();
    await locallySaved(workshop);
    assert.ok((await localCheckpoint(workshop)).tick > saved.tick);
    await offlineVictorySmoke(workshop);
    assert.deepEqual(sockets, [], 'Local routes must not open room sockets');
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}
