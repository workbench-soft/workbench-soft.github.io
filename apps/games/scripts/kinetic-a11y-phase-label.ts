import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { accessibilityObservations } from './kinetic-a11y-evidence.ts';

export async function readablePhaseLabel(page: Page, label: string) {
  const view = await page.locator('#mode').evaluate((node) => {
    const range = document.createRange();
    range.selectNodeContents(node);
    const text = range.getBoundingClientRect(),
      box = node.getBoundingClientRect();
    return {
      phase: node.textContent,
      // Small boards show the phase on the Run button and keep this label for screen readers.
      announcedOnly: getComputedStyle(node).clipPath === 'inset(50%)' && box.width > 0,
      lines: range.getClientRects().length,
      textWidth: text.width,
      width: box.width,
      left: box.left,
      right: box.right,
      viewport: innerWidth,
      fontSize: Number.parseFloat(getComputedStyle(node).fontSize),
    };
  });
  accessibilityObservations.push({ check: 'readable-phase-label', label, ...view });
  if (view.announcedOnly) return;
  assert.equal(view.lines, 1, 'The phase label stays on one readable line');
  assert.ok(view.textWidth <= view.width + 1 && view.fontSize >= 10, JSON.stringify(view));
  assert.ok(view.left >= 0 && view.right <= view.viewport, JSON.stringify(view));
}
