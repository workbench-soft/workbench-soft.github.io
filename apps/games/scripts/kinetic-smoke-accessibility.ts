import assert from 'node:assert/strict';
import { AxeBuilder } from '@axe-core/playwright';
import type { Page } from 'playwright';

export const ACCESSIBILITY_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

export async function accessibilitySmoke(pages: Page[]) {
  for (const page of pages) {
    const results = await new AxeBuilder({ page }).withTags(ACCESSIBILITY_TAGS).analyze();
    if (results.violations.some((rule) => rule.id === 'target-size')) {
      await rejectedTargetEvidence(page).catch((error) => console.error('Target evidence unavailable', error));
    }
    assert.deepEqual(
      results.violations.map(({ id, nodes }) => ({
        id,
        targets: nodes.map((node) => node.target),
        details: nodes.map((node) => node.failureSummary),
      })),
      [],
    );
    const disclosure = page.locator('#rejected-edits-panel > details > summary');
    if (await disclosure.isVisible()) {
      const bounds = await disclosure.boundingBox();
      assert.ok(
        bounds && bounds.width >= 44 && bounds.height >= 44,
        'Rejected edit disclosure has a full touch target',
      );
    }
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      'No page-level horizontal overflow',
    );
  }
}

async function rejectedTargetEvidence(page: Page) {
  const target = page.locator('#rejected-edits-panel > details > summary');
  if (!(await target.isVisible())) return;
  const evidence = await target.evaluate((node) => {
    const rect = node.getBoundingClientRect();
    const ancestors = [];
    for (let parent = node.parentElement; parent; parent = parent.parentElement) {
      const style = getComputedStyle(parent);
      ancestors.push({
        id: parent.id,
        className: parent.className,
        bounds: parent.getBoundingClientRect().toJSON(),
        overflow: style.overflowY,
        scrollTop: parent.scrollTop,
        clientHeight: parent.clientHeight,
        scrollHeight: parent.scrollHeight,
      });
    }
    const hits = [rect.top + 2, rect.top + rect.height / 2, rect.bottom - 2].map((y) => {
      const stack = document.elementsFromPoint(rect.left + rect.width / 2, y).slice(0, 6);
      return { y, stack: stack.map((hit) => ({ id: hit.id, tag: hit.tagName, className: hit.className })) };
    });
    const viewport = [innerWidth, innerHeight];
    const active = document.activeElement?.id;
    return { viewport, active, bounds: rect.toJSON(), ancestors, hits };
  });
  console.error('KUX10 rejected edit target evidence', JSON.stringify(evidence));
  const directory = process.env.KINETIC_SCREENSHOT_DIR;
  if (directory) {
    await page.screenshot({
      path: directory + '/w07-a11y-rejected-target-' + page.viewportSize()?.width + '.png',
      timeout: 5000,
    });
  }
}
