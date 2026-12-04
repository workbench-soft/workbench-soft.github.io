import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';

export async function idleAccessibilitySmoke(pages: Page[]) {
  const idleFrames = await pages[0]!.evaluate(async () => {
    let count = 0;
    const original = window.requestAnimationFrame;
    window.requestAnimationFrame = (callback) => {
      count++;
      return original.call(window, callback);
    };
    try {
      await new Promise((resolve) => setTimeout(resolve, 250));
      return count;
    } finally {
      window.requestAnimationFrame = original;
    }
  });
  assert.ok(idleFrames <= 2, 'Idle editor does not schedule continuous frames: ' + idleFrames);
  for (const page of pages) {
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    assert.deepEqual(
      results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })),
      [],
    );
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      'No page-level horizontal overflow',
    );
  }
}
