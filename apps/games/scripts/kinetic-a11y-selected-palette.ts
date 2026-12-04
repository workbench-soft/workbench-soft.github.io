import assert from 'node:assert/strict';
import type { Page } from 'playwright';

export async function selectedPartPalette(page: Page, kind = 'ball') {
  assert.equal(await page.evaluate(() => matchMedia('(forced-colors: active)').matches), true);
  const part = page.locator('[data-kind="' + kind + '"]');
  assert.equal(await part.getAttribute('aria-pressed'), 'true');
  assert.equal(await part.isDisabled(), false);
  const palette = await part.evaluate((node) => {
    const style = getComputedStyle(node);
    return {
      foreground: style.color,
      background: style.backgroundColor,
      adjustment: style.forcedColorAdjust,
      labels: [...node.querySelectorAll(':scope > span, :scope > small')].map((label) => {
        const value = getComputedStyle(label);
        return {
          text: label.textContent,
          foreground: value.color,
          fill: value.webkitTextFillColor,
          background: value.backgroundColor,
          adjustment: value.forcedColorAdjust,
        };
      }),
    };
  });
  assert.equal(palette.adjustment, 'auto', 'The selected card retains the user forced-colour adjustment');
  assert.notEqual(
    palette.foreground,
    palette.background,
    'The selected system palette has distinct text and background',
  );
  assert.equal(palette.labels.length, 3, 'Name, inventory and dimensions are all exposed');
  for (const label of palette.labels) {
    assert.ok(label.text?.trim());
    assert.equal(label.adjustment, 'none', 'Only selected labels preserve the explicit user system-colour pair');
    assert.equal(label.foreground, palette.foreground, 'Selected labels use the system HighlightText colour');
    assert.equal(label.fill, palette.foreground, 'Actual text fill matches the selected foreground');
    assert.equal(label.background, palette.background, 'Text backplates use the matching system Highlight background');
  }
  return palette;
}
