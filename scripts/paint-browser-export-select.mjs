import assert from 'node:assert/strict';

export async function verifyFormatTarget(dialog, enlarged = false) {
  const format = dialog.getByRole('combobox', { name: 'Format', exact: true });
  assert.equal(await format.getAttribute('id'), 'exportFormat');
  assert.equal(await format.getAttribute('class'), 'wbs-select-input');
  const geometry = await format.evaluate((element, stress) => {
    const field = element.closest('.wbs-field');
    const label = element.labels?.[0];
    if (stress) {
      field.style.setProperty('--wbs-typography-body-size', '2rem');
      field.style.setProperty('--wbs-typography-body-line-height', '3rem');
      field.style.setProperty('--wbs-typography-label-size', '1.75rem');
      field.style.setProperty('--wbs-typography-label-line-height', '2.5rem');
    }
    const bounds = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return {
      width: bounds.width,
      height: bounds.height,
      labelGap: label ? bounds.top - label.getBoundingClientRect().bottom : null,
      fontSize: parseFloat(style.fontSize),
      rootFontSize: parseFloat(getComputedStyle(document.documentElement).fontSize),
      border: style.borderColor,
      direction: style.direction,
      textOverflow: style.textOverflow,
      role: field.dataset.variant,
      tabIndex: element.tabIndex,
    };
  }, enlarged);
  const details = JSON.stringify(geometry);
  assert.equal(geometry.role, 'native-select', details);
  assert.equal(geometry.tabIndex, 0, details);
  assert.ok(geometry.height >= 44 && geometry.width >= 44, details);
  assert.ok(geometry.labelGap !== null && Math.abs(geometry.labelGap - 8) <= 0.5, details);
  assert.equal(geometry.border, 'rgb(129, 116, 97)', details);
  assert.equal(geometry.direction, 'ltr', details);
  assert.equal(geometry.textOverflow, 'ellipsis', details);
  assert.equal(geometry.fontSize, geometry.rootFontSize * (enlarged ? 2 : 1), details);
  return format;
}

export async function verifyFormatKeyboard(dialog, audit) {
  const format = await verifyFormatTarget(dialog);
  const transparent = dialog.getByRole('checkbox', { name: 'Preserve transparency' });
  await transparent.press('Space');
  assert.equal(await transparent.isChecked(), false);
  await format.press('ArrowDown');
  assert.equal(await format.inputValue(), 'image/jpeg');
  assert.equal(await transparent.isDisabled(), true);
  assert.equal(await transparent.isChecked(), false);
  await dialog.getByRole('slider', { name: /Quality/ }).waitFor();
  await dialog.getByLabel('Background', { exact: true }).waitFor();
  assert.equal(await format.evaluate((element) => element === document.activeElement), true);
  assert.equal(await format.evaluate((element) => getComputedStyle(element).outlineColor), 'rgb(247, 241, 230)');
  assert.equal(await format.evaluate((element) => getComputedStyle(element).outlineStyle), 'solid');
  await audit('Keyboard-selected JPEG');
  await format.press('ArrowDown');
  assert.equal(await format.inputValue(), 'image/webp');
  assert.equal(await transparent.isEnabled(), true);
  assert.equal(await transparent.isChecked(), false);
  await dialog.getByLabel('Background', { exact: true }).waitFor();
  await format.press('ArrowUp');
  await format.press('ArrowUp');
  assert.equal(await format.inputValue(), 'image/png');
  assert.equal(await dialog.locator('#exportQuality').count(), 0);
  await transparent.press('Space');
  assert.equal(await transparent.isChecked(), true);
  assert.equal(await dialog.locator('#exportBackground').count(), 0);
}
