import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { PortId } from '../src/kinetic/port-authoring-state.ts';
import { fragmentTab } from './kinetic-fragment-keyboard-support.ts';
import { accessibleTarget } from './kinetic-a11y-focus.ts';

export type PortInput = 'keyboard' | 'touch';
export const portEndpoint = (id: string, port: PortId) => JSON.stringify([id, port]);

export async function portFocus(page: Page, selector: string) {
  await page.bringToFront();
  const backwards = await page
    .locator(selector)
    .evaluate(
      (node) =>
        document.activeElement === document.body ||
        (!!document.activeElement &&
          !!(document.activeElement.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_PRECEDING)),
    );
  await fragmentTab(page, selector, backwards);
  await accessibleTarget(page, selector, 44);
}

export async function portSelect(page: Page, selector: string, value: string, input: PortInput = 'keyboard') {
  if (input === 'touch') await page.locator(selector).selectOption(value);
  else {
    const index = await page
      .locator(selector)
      .evaluate(
        (node, wanted) => [...(node as HTMLSelectElement).options].findIndex((option) => option.value === wanted),
        value,
      );
    assert.ok(index >= 0, selector + ' offers the requested public option');
    await portFocus(page, selector);
    await page.keyboard.press('Home');
    for (let step = 0; step < index; step++) await page.keyboard.press('ArrowDown');
  }
  assert.equal(await page.locator(selector).inputValue(), value);
}

export async function portActivate(page: Page, selector: string, input: PortInput = 'keyboard') {
  if (input === 'touch') await page.locator(selector).tap();
  else {
    await portFocus(page, selector);
    await page.keyboard.press('Enter');
  }
}

export async function portStart(page: Page, part: string, port: PortId | '', input: PortInput = 'keyboard') {
  await page.bringToFront();
  for (const panel of ['library', 'inspector']) {
    const toggle = page.locator('#toggle-' + panel);
    if ((await toggle.getAttribute('aria-expanded')) === 'true')
      await portActivate(page, (await toggle.isVisible()) ? '#toggle-' + panel : '#close-' + panel, input);
  }
  await fragmentTab(page, '#board', true);
  await page.keyboard.press('Escape');
  await portActivate(page, '#toggle-inspector', input);
  await portSelect(page, '#part-picker', part, input);
  const group = page.locator('#inspector-connections');
  if (input === 'touch' && (await group.getAttribute('open')) === null)
    await portActivate(page, '#inspector-connections > summary', input);
  await portSelect(page, '#connection-port', port, input);
  assert.equal(await group.getAttribute('open'), '');
  // selectOption emulates a native select choice, not the user's preceding scroll.
  // Keep the real keyboard focus path untouched and verify the full touch target.
  if (input === 'touch') await page.locator('#connection-port').scrollIntoViewIfNeeded();
  await accessibleTarget(page, '#connection-port', 44);
  await portActivate(page, '#connect-selected', input);
  assert.equal(await page.locator('#connection-target').isVisible(), true);
}

export async function portDestination(page: Page, part: string, port: PortId, input: PortInput = 'keyboard') {
  await portSelect(page, '#connection-target', portEndpoint(part, port), input);
  assert.equal(await page.locator('#part-picker').inputValue(), part);
  assert.equal(await page.locator('#connection-port').inputValue(), port);
}

export async function portShot(page: Page, name: string) {
  if (!process.env.KINETIC_SCREENSHOT_DIR) return;
  await page.waitForTimeout(350);
  await page.screenshot({ path: process.env.KINETIC_SCREENSHOT_DIR + '/w07-port-' + name + '.png' });
}
