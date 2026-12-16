import assert from 'node:assert/strict';

export async function verifyTransparencyTarget(dialog) {
  const transparency = dialog.getByRole('checkbox', { name: 'Preserve transparency' });
  const label = transparency.locator('..');
  assert.equal(await dialog.getAttribute('data-wbs-theme'), 'paint-dark');
  assert.equal(await label.getAttribute('class'), 'wbs-checkbox');
  const target = await label.boundingBox();
  const input = await transparency.boundingBox();
  const copy = await label.locator('.wbs-checkbox-copy').boundingBox();
  assert.ok(input && copy, 'Transparency glyph and label must be visible');
  const gap = Math.max(copy.x - input.x - input.width, input.x - copy.x - copy.width);
  assert.ok(gap >= 8 && gap <= 9, 'Transparency glyph and label must keep the canonical gap');
  assert.ok(target && target.width >= 44 && target.height >= 44, 'Transparency label must be a 44 px target');
  return { transparency, label };
}

export async function verifyTransparencyFocus(label) {
  assert.equal(await label.evaluate((element) => getComputedStyle(element).outlineColor), 'rgb(247, 241, 230)');
  assert.equal(await label.evaluate((element) => getComputedStyle(element).outlineStyle), 'solid');
}
