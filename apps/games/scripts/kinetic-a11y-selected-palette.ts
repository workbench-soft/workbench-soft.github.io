import assert from 'node:assert/strict';
import type { Page } from 'playwright';

function rgba(value: string) {
  const channels = value.match(/[\d.]+/g)?.map(Number);
  assert.ok(channels && channels.length >= 3, 'A resolved CSS colour is recorded');
  return [...channels.slice(0, 3), channels[3] ?? 1];
}

function luminance(channels: number[]) {
  return channels
    .slice(0, 3)
    .map((channel) => channel / 255)
    .map((channel) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4))
    .reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);
}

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
  const contrastRatios: number[] = [];
  for (const label of palette.labels) {
    assert.ok(label.text?.trim());
    assert.equal(label.adjustment, 'none', 'Only selected labels preserve the explicit user system-colour pair');
    assert.equal(label.foreground, palette.foreground, 'Selected labels use the system HighlightText colour');
    assert.equal(label.fill, palette.foreground, 'Actual text fill matches the selected foreground');
    assert.equal(label.background, palette.labels[0].background, 'All three labels use the same system background');
    const background = rgba(label.background),
      parent = rgba(palette.background);
    assert.ok(background[3] > 0, 'The selected label has an explicit background');
    const composite = background
      .slice(0, 3)
      .map((channel, index) => channel * background[3] + parent[index] * (1 - background[3]));
    const light = [luminance(rgba(label.foreground)), luminance(composite)].toSorted((a, b) => b - a);
    const contrast = (light[0] + 0.05) / (light[1] + 0.05);
    assert.ok(contrast >= 4.5, 'Selected label computed contrast reaches 4.5:1');
    contrastRatios.push(contrast);
  }
  return { ...palette, contrastRatios };
}
