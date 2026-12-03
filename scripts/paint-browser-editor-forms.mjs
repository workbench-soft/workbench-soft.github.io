import assert from 'node:assert/strict';
import { drag } from './paint-browser-move.mjs';

export async function verifyEditorForms(browser, url, axe) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  try {
    await page.goto(url);
    await page.locator('#new[data-paint-react]').click();
    const dialog = page.getByRole('dialog', { name: 'New image' });
    await dialog.getByRole('spinbutton', { name: 'Canvas width (px)' }).fill('8192');
    await dialog.getByRole('spinbutton', { name: 'Canvas height (px)' }).fill('8192');
    assert.equal(await dialog.getByRole('button', { name: 'Create image' }).isDisabled(), true);
    await dialog.getByRole('spinbutton', { name: 'Canvas width (px)' }).fill('320');
    await dialog.getByRole('spinbutton', { name: 'Canvas height (px)' }).fill('240');
    await page.addScriptTag({ path: axe });
    const violations = await page.evaluate(async () => {
      const result = await window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
      });
      return result.violations.map((item) => item.id);
    });
    assert.deepEqual(violations, []);
    await dialog.getByRole('button', { name: 'Create image' }).click();
    await page.waitForFunction(() => document.getElementById('image').width === 320);
    await page.locator('[data-tool="text"]').click();
    await page.locator('#textContent').fill('First');
    await drag(page, { x: 30, y: 30 }, { x: 30, y: 30 });
    await page.locator('#editText').click();
    const text = page.getByRole('dialog', { name: 'Edit text layer' });
    await text.getByRole('textbox', { name: 'Text', exact: true }).fill('Second');
    await text.getByRole('button', { name: 'Apply text' }).click();
    await text.waitFor({ state: 'hidden' });
    await page.locator('#editText').click();
    assert.equal(await text.getByRole('textbox', { name: 'Text', exact: true }).inputValue(), 'Second');
    await page.keyboard.press('Escape');
    await text.waitFor({ state: 'hidden' });
    await page.locator('#undo').click();
    await page.locator('#editText').click();
    assert.equal(await text.getByRole('textbox', { name: 'Text', exact: true }).inputValue(), 'First');
    await page.keyboard.press('Escape');
  } finally {
    await page.close();
  }
}
