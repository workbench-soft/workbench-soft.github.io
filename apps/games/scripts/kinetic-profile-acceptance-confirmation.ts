import assert from 'node:assert/strict';
import type { Locator, Page } from 'playwright';

export async function waitForProfileConfirmation(page: Page, group: Locator, checkbox: Locator) {
  try {
    await group.waitFor({ state: 'visible', timeout: 10000 });
    await checkbox.waitFor({ state: 'visible', timeout: 10000 });
    const label = group.getByLabel('I understand that my guest profile will be permanently deleted.');
    assert.equal(await label.count(), 1, 'Confirmation has an accessible label');
    assert.equal(await group.getByRole('checkbox').count(), 1, 'Native checkbox is exposed to assistive technology');
    const bounds = await checkbox.boundingBox();
    assert.ok(bounds && bounds.width >= 24 && bounds.height >= 24, 'Checkbox has a 24px minimum target');
    const fits = await group.evaluate((node) => node.scrollWidth <= node.clientWidth + 1);
    assert.ok(fits, 'Confirmation fits its panel');
  } catch (error) {
    const diagnostic = await page.evaluate(() => {
      const fieldsets = [...document.querySelectorAll<HTMLFieldSetElement>('dialog fieldset')];
      return fieldsets.map((fieldset) => {
        const input = fieldset.querySelector('input[type=checkbox]');
        const rect = input?.getBoundingClientRect();
        return {
          legend: fieldset.querySelector('legend')?.textContent,
          hidden: fieldset.hidden,
          disabled: fieldset.disabled,
          display: getComputedStyle(fieldset).display,
          visibility: getComputedStyle(fieldset).visibility,
          checkbox: input && {
            display: getComputedStyle(input).display,
            visibility: getComputedStyle(input).visibility,
            width: rect?.width,
            height: rect?.height,
          },
          dialogOpen: fieldset.closest('dialog')?.open,
          detailsOpen: fieldset.closest('details')?.open,
        };
      });
    });
    console.error('KINETIC_PROFILE_CONFIRMATION_DIAGNOSTIC', JSON.stringify(diagnostic));
    throw error;
  }
}
