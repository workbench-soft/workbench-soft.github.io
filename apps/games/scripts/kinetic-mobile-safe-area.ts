import assert from 'node:assert/strict';
import type { Browser, Page } from 'playwright';
import { closePanels, openPanel, paint } from './kinetic-panel-smoke-support.ts';

type Insets = { top: number; right: number; bottom: number; left: number };
const PHONES: [number, number, Insets][] = [
  [390, 844, { top: 47, right: 0, bottom: 34, left: 0 }],
  [844, 390, { top: 0, right: 47, bottom: 21, left: 47 }],
];

/** Reachable controls that lie under a notch, a status bar or a home indicator. */
function coveredControls(page: Page, insets: Insets) {
  return page.evaluate((inset) => {
    const covered = [];
    for (const node of document.querySelectorAll('button:not(.panel-grip), a[href], select, summary, input')) {
      const box = node.getBoundingClientRect();
      const top = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
      if (!box.width || !top || !node.contains(top)) continue;
      const beside = box.left < inset.left - 1 || box.right > innerWidth - inset.right + 1;
      // Scrolling content may pass the bottom edge, so only fixed controls count there.
      const under = box.bottom > innerHeight - inset.bottom + 1 && !node.closest('.panel-body, dialog, main');
      if (beside || box.top < inset.top - 1 || under) covered.push(node.id || node.outerHTML.slice(0, 90));
    }
    return covered;
  }, insets);
}

/** KUX04: a notched phone in both orientations, then a phone keyboard over the parts search. */
export async function mobileSafeArea(browser: Browser, origin: string) {
  for (const [width, height, insets] of PHONES) {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true });
    try {
      const page = await context.newPage();
      const devtools = await context.newCDPSession(page);
      await devtools.send('Emulation.setSafeAreaInsetsOverride', { insets });
      const check = async (view: string) => {
        await paint(page);
        assert.deepEqual(await coveredControls(page, insets), [], `${view} stays inside the safe area at ${width}px`);
      };
      await page.goto(origin + '/games/kinetic/?new=1');
      await page.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
      await check('The board');
      await openPanel(page, 'inspector', false);
      await check('The inspector');
      await closePanels(page);
      await page.locator('#tutorial-help').click();
      await page.locator('dialog:modal').waitFor();
      await check('The help dialog');
      await page.keyboard.press('Escape');
      await openPanel(page, 'library');
      await check('The parts panel');

      const search = page.locator('#parts-search');
      if (!(await search.isVisible())) await page.locator('#expand-library').click();
      if (!(await search.isVisible())) await page.locator('#library-panel summary:visible').first().click();
      const small = await page
        .locator('input:not([type="checkbox"], [type="radio"], [type="range"]), select, textarea')
        .evaluateAll((nodes) =>
          nodes.filter((node) => parseFloat(getComputedStyle(node).fontSize) < 16).map((n) => n.id),
        );
      assert.deepEqual(small, [], 'Safari zooms into a field with text under 16px');
      await search.focus();
      await page.setViewportSize({ width, height: Math.round(height * 0.6) });
      await paint(page);
      for (const control of [search, page.locator('#close-library')])
        assert.ok(
          await control.evaluate((node) => {
            const box = node.getBoundingClientRect();
            const top = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
            return document.activeElement?.id === 'parts-search' && !!top && node.contains(top);
          }),
          `The search and Close stay visible above the keyboard at ${width}px`,
        );
      await page.setViewportSize({ width, height });
      await page.locator('#close-library').click();
      await paint(page);
      const [area, board] = await Promise.all(
        ['#editor-layout', '#board'].map((selector) => page.locator(selector).boundingBox()),
      );
      assert.ok(area && board);
      const gap = area.y + area.height - board.y - board.height;
      assert.ok(gap <= insets.bottom + 1, `The board fills the screen after the parts search closes at ${width}px`);
    } finally {
      await context.close();
    }
  }
}
