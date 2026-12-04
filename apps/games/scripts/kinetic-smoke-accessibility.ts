import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { gameMatchers } from '../a11y/scanner.ts';

export const ACCESSIBILITY_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'];

export async function accessibilitySmoke(pages: Page[]) {
  for (const page of pages) {
    const result = await gameMatchers().toBeAccessible(page);
    assert.equal(result.pass, true, result.message());
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      'No page-level horizontal overflow',
    );
  }
}
