import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { closePanels, openPanel, paint } from './kinetic-panel-smoke-support.ts';

/** Controls below 44px or closer than 8px. The panel grip is exempt: Close does the same job. */
function crowdedControls(page: Page) {
  return page.evaluate(() => {
    const boxes = [];
    for (const node of document.querySelectorAll('button:not(.panel-grip), a[href], select, summary, input')) {
      // A checkbox, radio or slider is tapped through its label.
      const target = (node.matches('[type=checkbox], [type=radio], [type=range]') && node.closest('label')) || node;
      const box = target.getBoundingClientRect();
      const top = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
      if (box.width && top && target.contains(top)) boxes.push({ node, box, name: node.id || node.outerHTML });
    }
    const problems = [];
    for (const [index, { node, box, name }] of boxes.entries()) {
      if (box.width < 43.5 || box.height < 43.5) problems.push(`${name} is ${box.width}×${box.height}`);
      for (const other of boxes.slice(index + 1)) {
        const x = Math.max(box.left, other.box.left) - Math.min(box.right, other.box.right);
        const y = Math.max(box.top, other.box.top) - Math.min(box.bottom, other.box.bottom);
        const gap = Math.max(x, y);
        // Panel content may scroll right up to its fixed header, or under it.
        const scrolled = !!node.closest('.panel-body') !== !!other.node.closest('.panel-body');
        if (!scrolled && gap > -0.5 && gap < 7.5 && !node.contains(other.node))
          problems.push(`${name} to ${other.name}: ${gap}`);
      }
    }
    return problems;
  });
}

/** KUX01 and KUX04: comfortable targets on the board, in the goals and in both panels. */
export async function mobileTouchTargets(page: Page) {
  const check = async (view: string) => {
    await paint(page);
    assert.deepEqual(await crowdedControls(page), [], view + ' keeps 44px controls 8px apart');
  };
  await closePanels(page);
  await check('The board');
  await page.locator('#toggle-objective').click();
  await check('The expanded goals');
  await page.locator('#toggle-objective').click();
  await openPanel(page, 'library');
  await check('The parts rail');
  await openPanel(page, 'inspector', false);
  await check('The inspector');
  for (const summary of await page.locator('.inspector-group > summary').all()) {
    const open = await summary.evaluate((node) => (node.parentElement as HTMLDetailsElement).open);
    await summary.scrollIntoViewIfNeeded();
    if (!open) await summary.click();
    await check('The inspector section ' + (await summary.textContent()));
    if (!open) await summary.click();
  }
  await closePanels(page);
}
