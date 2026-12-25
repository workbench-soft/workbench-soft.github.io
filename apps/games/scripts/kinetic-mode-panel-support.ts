import assert from 'node:assert/strict';
import { AxeBuilder } from '@axe-core/playwright';
import type { Page } from 'playwright';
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

/** Problems with touch size, spacing or width of every control now in the panel. */
function crowded(page: Page) {
  return modePanel(page).evaluate((panel) => {
    const nodes = [...panel.querySelectorAll('button, select, summary, input')];
    const boxes = nodes.map((node) => {
      const target = node.matches('[type=radio], [type=checkbox]') ? node.closest('label')! : node;
      return { name: target.textContent!.slice(0, 30), box: target.getBoundingClientRect() };
    });
    const problems: string[] = [];
    for (const [index, { name, box }] of boxes.entries()) {
      if (box.width < 43.5 || box.height < 43.5) problems.push(`${name} is ${box.width}×${box.height}`);
      if (box.left < -0.5 || box.right > innerWidth + 0.5) problems.push(name + ' leaves the screen');
      for (const other of boxes.slice(index + 1)) {
        const x = Math.max(box.left, other.box.left) - Math.min(box.right, other.box.right);
        const y = Math.max(box.top, other.box.top) - Math.min(box.bottom, other.box.bottom);
        if (Math.max(x, y) < 7.5) problems.push(`${name} to ${other.name}: ${Math.max(x, y)}`);
      }
    }
    if (panel.scrollWidth > panel.clientWidth) problems.push('The panel scrolls sideways');
    return problems;
  });
}

export async function assertModePanel(page: Page, step: string) {
  assert.deepEqual(await crowded(page), [], step + ' keeps 44px controls 8px apart');
  const rows = await modePanel(page).locator('li').allInnerTexts();
  for (const row of rows) assert.doesNotMatch(row, /:\s*$/, step + ' leaves no player row unfinished');
  const axe = await new AxeBuilder({ page }).include('.mode-panel').withTags(ACCESSIBILITY_TAGS).analyze();
  const violations = axe.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }));
  assert.deepEqual(violations, [], step + ' passes axe');
}
