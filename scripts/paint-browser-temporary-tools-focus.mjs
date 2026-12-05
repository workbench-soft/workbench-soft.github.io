import assert from 'node:assert/strict';
import { expectTemporaryTool, expectTemporaryArtwork } from './paint-browser-temporary-tools-fixture.mjs';

async function expectKeyboardFocus(page, selector) {
  const control = page.locator(selector);
  assert.equal(await control.isVisible(), true, 'The focused control stays visible');
  assert.equal(await control.isEnabled(), true, 'The focused control stays enabled');
  assert.equal(
    await control.evaluate((node) => {
      const style = getComputedStyle(node);
      const box = node.getBoundingClientRect();
      return (
        document.activeElement === node &&
        node.matches(':focus-visible') &&
        style.outlineStyle !== 'none' &&
        parseFloat(style.outlineWidth) >= 2 &&
        style.outlineColor !== 'rgba(0, 0, 0, 0)' &&
        box.top >= 0 &&
        box.bottom <= innerHeight &&
        box.left >= 0 &&
        box.right <= innerWidth
      );
    }),
    true,
    'Keyboard focus remains on the control with a visible outline inside the viewport',
  );
}

async function focusByKeyboard(page, selector) {
  await page.locator(selector).focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  await expectKeyboardFocus(page, selector);
}

export async function verifyTemporaryFocus(page, original) {
  const sequences = [
    [
      ['down', 'Alt'],
      ['up', 'Alt'],
    ],
    [
      ['down', 'Alt'],
      ['down', 'Shift'],
      ['up', 'Alt'],
      ['up', 'Shift'],
    ],
    [
      ['down', 'Shift'],
      ['down', 'Alt'],
      ['up', 'Shift'],
      ['up', 'Alt'],
    ],
  ];
  for (const [tool, selector] of [
    ['clone', '#sample'],
    ['transform', '#centerMoveLayer'],
  ]) {
    await page.locator(`[data-tool="${tool}"]`).click();
    await focusByKeyboard(page, selector);
    const label = await page.locator('#stage').getAttribute('aria-label');
    for (const sequence of sequences)
      for (const [action, key] of sequence) {
        await page.keyboard[action](key);
        await expectTemporaryTool(page, tool);
        await expectKeyboardFocus(page, selector);
        assert.equal(await page.locator('#stage').getAttribute('aria-label'), label);
      }
    await expectTemporaryArtwork(page, original, 'Property-button modifiers leave artwork and history unchanged');
  }

  const palette = '[data-tool="brush"]';
  await page.locator(palette).click();
  await focusByKeyboard(page, palette);
  const label = await page.locator('#stage').getAttribute('aria-label');
  await page.keyboard.down('Alt');
  await expectTemporaryTool(page, 'transform');
  await expectKeyboardFocus(page, palette);
  assert.match(await page.locator('#stage').getAttribute('aria-label'), /Move: arrows/);
  await page.keyboard.down('Shift');
  await page.keyboard.up('Shift');
  await expectTemporaryTool(page, 'transform');
  await expectKeyboardFocus(page, palette);
  await page.keyboard.up('Alt');
  await expectTemporaryTool(page, 'brush');
  await expectKeyboardFocus(page, palette);
  assert.equal(await page.locator('#stage').getAttribute('aria-label'), label);
  await page.locator('[data-tool="brush"]').click();
  await expectTemporaryTool(page, 'brush');
  await page.locator('#stage').focus();
  await expectTemporaryArtwork(page, original, 'Palette modifiers restore selection without editing pixels');
}
