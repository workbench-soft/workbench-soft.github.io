import { observeAutoWorker } from './paint-browser-correction-auto-probe.mjs';
import assert from 'node:assert/strict';
import { openCorrectionAnalysisFixture } from './paint-browser-correction-analysis-fixture.mjs';

export async function verifyCorrectionPicker(browser, url, axe) {
  const { page, dialog, audit } = await openCorrectionAnalysisFixture(browser, url, axe);
  try {
    const temperature = dialog.getByRole('spinbutton', { name: 'Temperature — Value', exact: true });
    const tint = dialog.getByRole('spinbutton', { name: 'Tint — Value', exact: true });
    const read = async () => [Number(await temperature.inputValue()), Number(await tint.inputValue())];
    const original = await read();
    await dialog.locator('summary').filter({ hasText: 'White balance eyedropper' }).click();
    await audit('Open white-balance picker');
    const sample = dialog.getByRole('button', { name: 'Sample neutral gray', exact: true });
    await sample.focus();
    await page.keyboard.press('Enter');
    await dialog.getByText(/White balance proposal:/).waitFor();
    const proposal = await read();
    assert.ok(proposal[0] < 0);
    assert.notDeepEqual(proposal, original);
    await audit('Keyboard neutral-gray sampling');
    const x = dialog.getByRole('spinbutton', { name: 'X (px)', exact: true });
    for (const [coordinate, message] of [
      ['5', 'This sample is clipped; choose a midtone.'],
      ['15', 'This sample is transparent.'],
      ['25', 'This sample is too colorful; choose neutral gray.'],
    ]) {
      await x.fill(coordinate);
      await x.blur();
      await sample.click();
      await dialog.getByText(message, { exact: true }).waitFor();
      assert.deepEqual(await read(), proposal);
      await audit(message);
    }
    const pickerImage = dialog
      .getByRole('button', { name: 'Sample neutral gray on preview', exact: true })
      .locator('canvas');
    await pickerImage.scrollIntoViewIfNeeded();
    const box = await pickerImage.boundingBox();
    assert.ok(box);
    // Use an integer viewport coordinate inside pixel 50, not the rounded CSS midpoint.
    const clientX = Math.ceil(box.x + box.width * 0.5);
    assert.ok(clientX < box.x + box.width * 0.51);
    await page.mouse.click(clientX, Math.ceil(box.y + box.height / 2));
    await dialog.getByText(/White balance proposal:/).waitFor();
    assert.equal(await x.inputValue(), '50');
    assert.deepEqual(await read(), proposal);
    await audit('Pointer neutral-gray sampling');
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    await observeAutoWorker(page, 'hold');
    await page.locator('#colorCorrection').click();
    await dialog.getByRole('button', { name: 'Cancel Auto analysis', exact: true }).click();
    assert.deepEqual(await read(), original, 'Cancel must discard the picker draft');
    console.log('White balance: keyboard/pointer sampling, rejected samples and cancellation passed');
  } finally {
    await page.close();
  }
}
