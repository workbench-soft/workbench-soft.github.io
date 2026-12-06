import assert from 'node:assert/strict';
import { openStackFixture } from './paint-browser-correction-stack-fixture.mjs';

export async function verifyStackDuplicate(browser, url, axe) {
  const f = await openStackFixture(browser, url, axe);
  try {
    await f.open();
    await f.editExposure(0.6);
    const original = await f.save();
    await f.open();
    await f.dialog().getByRole('button', { name: 'Duplicate adjustment' }).click();
    await f.page.locator('[role="dialog"][data-correction-mode="duplicate"]').waitFor();
    await f.audit('Duplicate adjustment interaction');
    assert.equal(await f.dialog().getByRole('spinbutton', { name: 'Exposure (EV) — Value' }).inputValue(), '0.6');
    assert.equal(await f.dialog().getByRole('button', { name: 'Apply', exact: true }).isEnabled(), true);
    await f.dialog().getByRole('button', { name: 'Apply', exact: true }).click();
    await f.dialog().waitFor({ state: 'hidden' });
    const stacked = await f.save();
    assert.equal(stacked.layers[0].colorCorrection.records.length, 2);
    const records = stacked.layers[0].colorCorrection.records;
    assert.notEqual(records[0].id, records[1].id);
    assert.deepEqual(records[0].recipe, records[1].recipe);
    await f.page.locator('#undo').click();
    assert.deepEqual((await f.save()).layers[0].colorCorrection, original.layers[0].colorCorrection);
    await f.page.locator('#redo').click();
    assert.deepEqual((await f.save()).layers[0].colorCorrection, stacked.layers[0].colorCorrection);
    console.log('P25 duplicate adjustment: accessible, editable, durable and undoable');
  } finally {
    await f.page.close();
  }
}

export async function verifyStackUnsavedSwitch(browser, url, axe) {
  const f = await openStackFixture(browser, url, axe);
  try {
    await f.addTwo();
    await f.open();
    const input = f.dialog().getByRole('spinbutton', { name: 'Exposure (EV) — Value' });
    await input.fill('1.2');
    await input.blur();
    assert.equal(await f.dialog().getByRole('combobox', { name: 'Adjustments' }).isDisabled(), true);
    assert.equal(await f.dialog().getByRole('button', { name: 'Remove adjustment' }).isDisabled(), true);
    await f.dialog().getByText('Apply or cancel changes before switching adjustments.').waitFor();
    await f.audit('Unsaved stack edits disable switching interaction');
    await f.page.keyboard.press('Escape');
    await f.dialog().waitFor({ state: 'hidden' });
    assert.equal((await f.save()).layers[0].colorCorrection.records[1].recipe.values.exposure, 0.9);
    console.log('P25 dirty stack drafts cannot be silently discarded');
  } finally {
    await f.page.close();
  }
}
