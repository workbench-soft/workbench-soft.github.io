import assert from 'node:assert/strict';
import { AxeBuilder } from '@axe-core/playwright';
import type { Page } from 'playwright';
import { crowdedIn } from './kinetic-crowded-controls.ts';
import { ACCESSIBILITY_TAGS } from './kinetic-smoke-accessibility.ts';

export const modePanel = (page: Page) => page.locator('.mode-panel');

/** Focus stays in the panel after an action, also when that action removed its own button. */
export async function press(page: Page, name: string) {
  const button = modePanel(page).getByRole('button', { name, exact: true });
  await button.focus();
  await page.keyboard.press('Enter');
}

export async function assertFocusKept(page: Page, step: string) {
  const kept = await modePanel(page).evaluate((panel) => panel.contains(document.activeElement));
  assert.ok(kept, step + ': keyboard focus stays in the mode panel');
}

export async function assertModePanel(page: Page, step: string) {
  assert.deepEqual(await crowdedIn(modePanel(page)), [], step + ' keeps 44px controls 8px apart');
  const rows = await modePanel(page).locator('li').allInnerTexts();
  for (const row of rows) assert.doesNotMatch(row, /:\s*$/, step + ' leaves no player row unfinished');
  const axe = await new AxeBuilder({ page }).include('.mode-panel').withTags(ACCESSIBILITY_TAGS).analyze();
  const violations = axe.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }));
  assert.deepEqual(violations, [], step + ' passes axe');
}
