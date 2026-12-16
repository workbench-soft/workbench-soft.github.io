import assert from 'node:assert/strict';

export async function verifyTransparencyTarget(dialog) {
  const transparency = dialog.getByRole('checkbox', { name: 'Preserve transparency' });
  const label = transparency.locator('..');
  assert.equal(await dialog.getAttribute('data-wbs-theme'), 'paint-dark');
  assert.equal(await label.getAttribute('class'), 'wbs-checkbox');
  await transparency.scrollIntoViewIfNeeded();
  // Read all boxes in one layout snapshot, including when the RTL dialog is scrolled.
  const geometry = await label.evaluate((element) => {
    const target = element.getBoundingClientRect();
    const input = element.querySelector('.wbs-checkbox-input')?.getBoundingClientRect();
    const copy = element.querySelector('.wbs-checkbox-copy')?.getBoundingClientRect();
    return {
      target: { width: target.width, height: target.height },
      input: input?.toJSON(),
      copy: copy?.toJSON(),
      gap: input && copy ? Math.max(copy.left - input.right, input.left - copy.right) : null,
      columnGap: getComputedStyle(element).columnGap,
    };
  });
  const details = JSON.stringify(geometry);
  assert.ok(
    geometry.input?.width && geometry.input.height && geometry.copy?.width && geometry.copy.height,
    `Transparency glyph and label must be visible: ${details}`,
  );
  assert.equal(geometry.columnGap, '8px', `Transparency must use the canonical gap: ${details}`);
  assert.ok(geometry.gap !== null && Math.abs(geometry.gap - 8) <= 0.5, `Transparency gap must be 8 px: ${details}`);
  assert.ok(
    geometry.target.width >= 44 && geometry.target.height >= 44,
    `Transparency must be a 44 px target: ${details}`,
  );
  return { transparency, label };
}

export async function verifyTransparencyFocus(label) {
  assert.equal(await label.evaluate((element) => getComputedStyle(element).outlineColor), 'rgb(247, 241, 230)');
  assert.equal(await label.evaluate((element) => getComputedStyle(element).outlineStyle), 'solid');
}
