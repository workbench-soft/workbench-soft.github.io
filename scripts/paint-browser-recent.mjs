import assert from 'node:assert/strict';

export async function verifyRecentDialog(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  try {
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    await page.evaluate(async () => {
      const { openRecoveryDatabase, runRecoveryTransaction, writeRecoveryProject } =
        await import('/paint/modules/recovery-store.js');
      const db = await openRecoveryDatabase();
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 32;
        canvas.height = 24;
        const png = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
        const project = {
          format: 'workbench-paint',
          version: 1,
          width: 32,
          height: 24,
          active: 0,
          layers: [{ name: 'Ink', visible: true, locked: false, opacity: 1, blend: 'source-over', png }],
        };
        await runRecoveryTransaction(db, 'readwrite', (store) =>
          Promise.all([
            writeRecoveryProject(store, { id: 'recent-a', name: 'First artwork', updated: 2, project }),
            writeRecoveryProject(store, { id: 'recent-b', name: 'Second artwork', updated: 1, project }),
          ]),
        );
      } finally {
        db.close();
      }
    });
    await page.locator('#recentFiles').click();
    const dialog = page.locator('#recoveryPanel');
    await dialog.getByRole('button', { name: 'Open First artwork' }).waitFor();
    const first = dialog.getByRole('button', { name: 'Open First artwork' });
    const originalButton = await first.elementHandle();
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    await page.locator('#recentFiles').click();
    await first.waitFor();
    assert.equal(await originalButton.evaluate((button) => button.isConnected), true, 'unchanged rows retain identity');
    const trigger = await page.locator('#recentFiles').boundingBox();
    const bounds = await dialog.boundingBox();
    assert.ok(bounds.y >= trigger.y + trigger.height, 'popup appears below toolbar button');
    assert.ok(Math.abs(bounds.x - trigger.x) <= 8, 'desktop popup is anchored to toolbar button');
    await dialog.getByRole('button', { name: 'Open First artwork' }).click();
    await page.waitForFunction(() => document.querySelector('#image').width === 32);
    await dialog.waitFor({ state: 'hidden' });
    await page.locator('#recentFiles').click();
    await dialog.getByRole('button', { name: 'Remove Second artwork' }).waitFor();
    page.once('dialog', (prompt) => prompt.accept());
    await dialog.getByRole('button', { name: 'Remove Second artwork' }).click();
    await dialog.getByRole('button', { name: 'Open Second artwork' }).waitFor({ state: 'detached' });
    await page.mouse.click(4, 4);
    await dialog.waitFor({ state: 'hidden' });
    assert.equal(await page.locator('#recentFiles').evaluate((el) => el === document.activeElement), true);
    console.log('Recent toolbar dialog placement, open, remove and keyboard dismissal passed');
  } finally {
    await page.close();
  }
}
