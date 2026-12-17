import assert from 'node:assert/strict';
import type { Page } from 'playwright';

export async function nativeTabTo(page: Page, selector: string, backwards = false) {
  const target = page.locator(selector);
  await target.waitFor({ state: 'attached' });
  const group = await target.evaluate((node) => {
    const owner = node.closest<HTMLDetailsElement>('.inspector-group');
    return owner && !owner.open && node !== owner.querySelector(':scope > summary') ? owner.id : '';
  });
  if (group) {
    await nativeTabTo(page, '#' + group + ' > summary', backwards);
    await page.keyboard.press('Enter');
  }
  await target.waitFor({ state: 'visible' });
  assert.equal(await target.isDisabled(), false, 'Keyboard target is enabled: ' + selector);
  for (let step = 0; step < 240; step++) {
    if (await target.evaluate((node) => node === document.activeElement && node.matches(':focus-visible'))) {
      await accessibleTarget(page, selector);
      const focus = await target.evaluate((node) => {
        const style = getComputedStyle(node);
        return { width: Number.parseFloat(style.outlineWidth), style: style.outlineStyle, color: style.outlineColor };
      });
      assert.ok(focus.width >= 2 && focus.style !== 'none', selector + ' has a visible focus outline');
      assert.notEqual(focus.color, 'rgba(0, 0, 0, 0)');
      return focus;
    }
    await page.keyboard.press(backwards ? 'Shift+Tab' : 'Tab');
  }
  assert.fail('Native Tab navigation did not reach ' + selector);
}

export async function accessibleTarget(page: Page, selector: string, minimum = 0) {
  const result = await page.locator(selector).evaluate((node) => {
    const rect = node.getBoundingClientRect();
    const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
    let left = 0,
      top = 0,
      right = innerWidth,
      bottom = innerHeight;
    for (let parent = node.parentElement; parent; parent = parent.parentElement) {
      const style = getComputedStyle(parent),
        bounds = parent.getBoundingClientRect();
      if (/(auto|scroll|hidden|clip)/.test(style.overflowX)) {
        left = Math.max(left, bounds.left);
        right = Math.min(right, bounds.right);
      }
      if (/(auto|scroll|hidden|clip)/.test(style.overflowY)) {
        top = Math.max(top, bounds.top);
        bottom = Math.min(bottom, bounds.bottom);
      }
    }
    return {
      x: rect.x,
      y: rect.y,
      width: rect.width,
      height: rect.height,
      visible: rect.left >= left - 1 && rect.top >= top - 1 && rect.right <= right + 1 && rect.bottom <= bottom + 1,
      hit: hit === node || (hit !== null && node.contains(hit)),
    };
  });
  assert.ok(result.visible && result.hit, selector + ' is fully visible and unobscured: ' + JSON.stringify(result));
  assert.ok(
    result.width >= minimum && result.height >= minimum,
    selector + ' meets the ' + minimum + ' CSS px target: ' + JSON.stringify(result),
  );
  return result;
}

export async function nativeOpenPanel(page: Page, name: 'library' | 'inspector') {
  await nativeTabTo(page, '#toggle-' + name);
  if ((await page.locator('#toggle-' + name).getAttribute('aria-expanded')) !== 'true')
    await page.keyboard.press('Enter');
  await page.locator('#' + name + '-panel .panel-body').waitFor({ state: 'visible' });
}

export async function nativeClosePanel(page: Page, name: 'library' | 'inspector') {
  await nativeTabTo(page, '#close-' + name, true);
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('#toggle-' + name).evaluate((node) => node === document.activeElement), true);
  await nativeTabTo(page, '#toggle-' + name);
}

export async function accessibleMissionControls(page: Page) {
  for (const selector of ['#toggle-objective', '#reset-mission', '#play']) {
    await page.locator(selector).scrollIntoViewIfNeeded();
    await accessibleTarget(page, selector, 44);
  }
}
