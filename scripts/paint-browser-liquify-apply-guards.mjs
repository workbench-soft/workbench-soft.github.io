import assert from 'node:assert/strict';
import { readLayers, withLiquifyApplyFixture } from './paint-browser-liquify-apply-fixture.mjs';

const rendererModule = '**/color-correction-renderer.js*';

async function selectOtherLayer(page) {
  return page.evaluate(async () => {
    const { getPaintPort } = await import('/paint/modules/paint-port-registry.js');
    const port = getPaintPort(document, 'layer-port');
    const other = port.getState().rows.find(({ name }) => name === 'Other layer');
    port.actions.select(other.id);
    return port.getState().activeId === other.id;
  });
}

export async function verifyLiquifyApplyGuards(browser, url) {
  await withLiquifyApplyFixture(browser, url, async ({ page, dialog, apply, undo, original, warped }) => {
    const rendererRequests = [];
    await page.route(rendererModule, async (route) => {
      rendererRequests.push(route.request().url());
      if (rendererRequests.length === 1) await route.abort('failed');
      else await route.continue();
    });
    await apply.click();
    await dialog.getByRole('alert').getByText('Could not apply.', { exact: false }).waitFor();
    assert.deepEqual(await readLayers(page), original);
    assert.equal(await undo.isDisabled(), true, 'Rejected Apply writes no history');
    assert.equal(await dialog.getByLabel('Mode').isDisabled(), true, 'Prepared retry prevents further editing');

    await apply.click();
    await dialog.waitFor({ state: 'detached' });
    assert.equal(rendererRequests.length, 2);
    assert.notEqual(rendererRequests[1], rendererRequests[0], 'Retry bypasses the failed module URL');
    assert.deepEqual(
      await readLayers(page),
      original.map((layer) => (layer.name === 'Liquify source' ? { ...layer, pixels: warped } : layer)),
    );
    await undo.click();
    assert.deepEqual(await readLayers(page), original);
    assert.equal(await undo.isDisabled(), true, 'Retry records exactly one edit');
  });

  await withLiquifyApplyFixture(browser, url, async ({ page, dialog, apply, cancel, undo, original }) => {
    const release = Promise.withResolvers();
    await page.route(
      rendererModule,
      async (route) => {
        await release.promise;
        await route.continue();
      },
      { times: 1 },
    );
    try {
      await Promise.all([page.waitForRequest(rendererModule), apply.click()]);
      assert.equal(await apply.isDisabled(), true);
      assert.equal(await cancel.isDisabled(), true);
      assert.equal(await selectOtherLayer(page), true, 'The editor selected a different layer during Apply');
    } finally {
      release.resolve();
    }
    await dialog.getByRole('alert').getByText('Could not apply.', { exact: false }).waitFor();
    assert.deepEqual(await readLayers(page), original, 'A stale preview cannot change either layer');
    assert.equal(await undo.isDisabled(), true);
    await cancel.click();
    await dialog.waitFor({ state: 'detached' });
    const selected = page.locator('#layerList').getByRole('button', { name: 'Select Other layer', exact: true });
    assert.equal(await selected.getAttribute('aria-pressed'), 'true', 'Cancel keeps the new active layer');
  });
}
