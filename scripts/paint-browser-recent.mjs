import assert from 'node:assert/strict';

export async function verifyRecentDialog(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  try {
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    if (process.env.PAINT_BROWSER_DIST === '1') {
      assert.equal(await page.locator('dialog#recoveryPanel').count(), 0);
      assert.equal(await page.locator('[data-paint-dialog-root="recent"]').count(), 1);
      assert.equal(await page.locator('[data-paint-recent-body]').count(), 1);
    }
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
    if (process.env.PAINT_BROWSER_DIST === '1') {
      await page.locator('#recoveryPanel[data-paint-modal]').waitFor();
      await dialog.locator('#recentList[data-paint-react]').waitFor();
      await dialog.locator('#recentMessage[data-paint-react]').waitFor({ state: 'attached' });
      await dialog.locator('#recentClose[data-paint-react]').waitFor();
      assert.equal(await dialog.locator('#recentMore[data-paint-react]').count(), 1);
      const body = dialog.locator('[data-paint-recent-body]');
      assert.equal(await body.locator(':scope > #recentMessage').count(), 1);
      assert.equal(await body.locator(':scope > #recentList').count(), 1);
      assert.equal(await body.locator(':scope > #recentMore').count(), 1);
      assert.equal(await body.locator(':scope > .recent-settings #recoveryEnabled[data-paint-react]').count(), 1);
      assert.equal(await body.locator(':scope > .recent-settings #resetOriginal[data-paint-react]').count(), 1);
    }
    await dialog.getByRole('button', { name: 'Open First artwork' }).waitFor();
    const first = dialog.getByRole('button', { name: 'Open First artwork' });
    const originalButton = await first.elementHandle();
    const originalList = await dialog.locator('#recentList').elementHandle();
    await dialog.getByRole('button', { name: 'Close recent files' }).click();
    await dialog.waitFor({ state: 'hidden' });
    await page.locator('#recentFiles').click();
    await first.waitFor();
    await page.waitForFunction(() => document.querySelector('#recentMessage').textContent === '');
    assert.equal(await originalButton.evaluate((button) => button.isConnected), true, 'unchanged rows retain identity');
    if (process.env.PAINT_BROWSER_DIST === '1') {
      assert.equal(await originalList.evaluate((list) => list === document.querySelector('#recentList')), true);
      assert.equal(await page.locator('[data-paint-dialog-root="recent"]').count(), 1);
    }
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
    await page.waitForFunction(() => document.getElementById('recentFiles') === document.activeElement);
    await page.evaluate(async () => {
      const { openRecoveryDatabase, runRecoveryTransaction, writeRecoveryProject } =
        await import('/paint/modules/recovery-store.js');
      const db = await openRecoveryDatabase();
      try {
        await runRecoveryTransaction(db, 'readwrite', (store) =>
          Promise.all(
            Array.from({ length: 45 }, (_, i) =>
              writeRecoveryProject(store, { id: 'test-' + i, name: 'Test ' + i, updated: Date.now() + i }),
            ),
          ),
        );
      } finally {
        db.close();
      }
    });
    await page.locator('#recentFiles').click();
    await dialog.getByRole('button', { name: 'Open Test 44' }).waitFor();
    assert.equal(await dialog.locator('li').count(), 40);
    await dialog.locator('#recentMore').click();
    assert.equal(await dialog.locator('li').count(), 45);
    assert.equal(await dialog.locator('#recentMore').isVisible(), false);
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('data-project')), 'test-4');
    await dialog.getByRole('button', { name: 'Open Test 44' }).click();
    await page.waitForFunction(() => document.querySelector('#recentMessage').textContent.includes('Invalid project'));
    assert.equal(await dialog.isVisible(), true, 'failed open reports the error without closing the dialog');
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    console.log('Recent toolbar dialog placement, actions, paging, errors and keyboard dismissal passed');
  } finally {
    await page.close();
  }
}
