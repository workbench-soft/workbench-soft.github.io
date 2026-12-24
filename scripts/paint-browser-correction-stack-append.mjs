import assert from 'node:assert/strict';
import { openStackFixture } from './paint-browser-correction-stack-fixture.mjs';
import { assertSamePng } from './paint-browser-png-pixels.mjs';

export async function verifyStackAppend(browser, url, axe) {
  const f = await openStackFixture(browser, url, axe);
  try {
    const before = await f.pixel(120, 30);
    await f.open();
    await f.editExposure(0.4);
    const first = await f.pixel(120, 30);
    assert.notDeepEqual(first, before);
    await f.open();
    await f.dialog().getByRole('button', { name: 'Add adjustment' }).click();
    await f.page.locator('[role="dialog"][data-correction-mode="append"]').waitFor();
    await f.audit('Add adjustment interaction');
    assert.equal(await f.dialog().getByRole('spinbutton', { name: 'Exposure (EV) — Value' }).inputValue(), '0');
    await f.editExposure(0.9);
    const after = await f.pixel(120, 30);
    assert.notDeepEqual(after, first);
    const saved = await f.save();
    assert.equal(saved.version, 2);
    assert.equal(saved.layers[0].colorCorrection.version, 3);
    assert.equal(saved.layers[0].colorCorrection.records.length, 2);
    await assertSamePng(f.page, saved.layers[0].png, f.project.layers[0].png);
    await f.page.locator('#undo').click();
    assert.deepEqual(await f.pixel(120, 30), first);
    await f.page.locator('#redo').click();
    assert.deepEqual(await f.pixel(120, 30), after);
    await f.load(saved);
    assert.deepEqual(await f.pixel(120, 30), after);
    await f.open();
    await f.dialog().getByRole('combobox', { name: 'Adjustments' }).selectOption('0');
    await f.page.locator('[role="dialog"][data-correction-index="0"]').waitFor();
    await f.audit('Select earlier adjustment interaction');
    assert.equal(await f.dialog().getByRole('spinbutton', { name: 'Exposure (EV) — Value' }).inputValue(), '0.4');
    await f.page.keyboard.press('Escape');
    console.log('P25 stack add, edit, history, project roundtrip and accessible choice passed');
  } finally {
    await f.page.close();
  }
}
