import assert from 'node:assert/strict';
import type { Page } from 'playwright';

// Every focus change in the keyboard construction uses native Tab, never focus(), click(), or DOM writes.
export async function fragmentTab(page: Page, selector: string, backwards = false) {
  const target = page.locator(selector);
  await target.waitFor({ state: 'attached' });
  const group = await target.evaluate((node) => {
    const owner = node.closest<HTMLDetailsElement>('.inspector-group');
    return owner && !owner.open && node !== owner.querySelector(':scope > summary') ? owner.id : '';
  });
  if (group) {
    await fragmentTab(page, '#' + group + ' > summary', backwards);
    await page.keyboard.press('Enter');
    await page.locator('#' + group + '[open]').waitFor({ state: 'attached' });
    await target.waitFor({ state: 'visible' });
    backwards = false;
  }
  const visited: string[] = [];
  // Each catalogue tile contributes several native focus stops. Bound by the actual DOM, not a fixed 300.
  const stops = await page.locator('button, a[href], input, select, textarea, summary, [tabindex]').count();
  // Chromium can traverse document focus scopes in both directions during responsive changes.
  // Allow a second circuit while still requiring native keyboard focus and a visible indicator.
  const limit = stops * 2;
  for (let step = 0; step <= limit + 2; step++) {
    const focus = await target.evaluate((node) => ({
      reached: node === document.activeElement,
      id:
        document.activeElement?.id ||
        document.activeElement?.closest('.part-tile')?.querySelector('[data-kind]')?.getAttribute('data-kind') ||
        document.activeElement?.textContent?.trim().slice(0, 40) ||
        document.activeElement?.tagName ||
        'none',
      foreground: document.hasFocus(),
    }));
    if (focus.reached) {
      if (!(await target.evaluate((node) => node.matches(':focus-visible')))) {
        // Touch can leave the board focused without keyboard modality. Traverse away and back natively.
        await page.keyboard.press('Tab');
        await page.keyboard.press('Shift+Tab');
      }
      assert.equal(await target.evaluate((node) => node === document.activeElement), true, selector);
      assert.equal(await target.evaluate((node) => node.matches(':focus-visible')), true, selector);
      return;
    }
    visited.push(focus.id + (focus.foreground ? '' : ' (background)'));
    if (visited.length > 16) visited.shift();
    await page.keyboard.press(backwards ? 'Shift+Tab' : 'Tab');
  }
  assert.fail('Native keyboard navigation did not reach ' + selector + '; last focus: ' + visited.join(' → '));
}

export async function fragmentKeyboardLink(page: Page, previous: string) {
  await fragmentTab(page, '#connect-selected');
  await page.keyboard.press('Enter');
  await fragmentTab(page, '#part-picker', true);
  await page.keyboard.press('End');
  await page.keyboard.press('ArrowUp');
  assert.equal(await page.locator('#part-picker').inputValue(), previous);
  await fragmentTab(page, '#connect-selected');
  await page.keyboard.press('Enter');
}

export async function fragmentKeyboardLast(page: Page, id: string) {
  await fragmentTab(page, '#part-picker', true);
  await page.keyboard.press('End');
  assert.equal(await page.locator('#part-picker').inputValue(), id);
  await fragmentTab(page, '#board', true);
}
