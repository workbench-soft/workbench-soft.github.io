import assert from 'node:assert/strict';

export async function verifyCheckboxTarget(dialog, name) {
  const checkbox = dialog.getByRole('checkbox', { name, exact: true });
  const label = checkbox.locator('..');
  assert.equal(await dialog.getAttribute('data-wbs-theme'), 'paint-dark');
  assert.equal(await label.getAttribute('class'), 'wbs-checkbox');
  await checkbox.scrollIntoViewIfNeeded();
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
    `${name} glyph and label must be visible: ${details}`,
  );
  assert.equal(geometry.columnGap, '8px', `${name} must use the canonical gap: ${details}`);
  assert.ok(geometry.gap !== null && Math.abs(geometry.gap - 8) <= 0.5, `${name} gap must be 8 px: ${details}`);
  assert.ok(geometry.target.width >= 44 && geometry.target.height >= 44, `${name} must be a 44 px target: ${details}`);
  return { checkbox, label };
}

export async function verifyCheckboxFocus(label) {
  assert.equal(await label.evaluate((element) => getComputedStyle(element).outlineColor), 'rgb(247, 241, 230)');
  assert.equal(await label.evaluate((element) => getComputedStyle(element).outlineStyle), 'solid');
}
