import assert from 'node:assert/strict';
import { AxeBuilder } from '@axe-core/playwright';
import type { Page } from 'playwright';

export const ACCESSIBILITY_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

export async function accessibilitySmoke(pages: Page[]) {
  for (const page of pages) {
    const results = await new AxeBuilder({ page }).withTags(ACCESSIBILITY_TAGS).analyze();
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
