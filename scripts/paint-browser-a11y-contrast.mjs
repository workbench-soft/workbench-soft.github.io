import assert from 'node:assert/strict';

// WCAG relative luminance of a computed rgb() color.
export function contrast(first, second) {
  const luminance = (color) => {
    const [r, g, b] = color
      .match(/[\d.]+/g)
      .slice(0, 3)
      .map((value) => value / 255)
      .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [dark, light] = [luminance(first), luminance(second)].sort((a, b) => a - b);
  return (light + 0.05) / (dark + 0.05);
}

const edges = (page, selector) =>
  page.locator(selector).evaluateAll((fields) =>
    fields
      .filter((field) => field.checkVisibility() && !field.matches('[type=range],[type=checkbox],[type=color]'))
      .map((field) => {
        let panel = field.parentElement;
        while (getComputedStyle(panel).backgroundColor === 'rgba(0, 0, 0, 0)') panel = panel.parentElement;
        const edge = getComputedStyle(field).borderTopColor;
        return { id: field.id || field.name, edge, panel: getComputedStyle(panel).backgroundColor };
      }),
  );

async function open(browser, url, options = {}) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, ...options });
  await page.goto(url);
  await page.locator('#layerList .layer-row').first().waitFor();
  return page;
}

// WCAG 1.4.11: a field edge has 3:1 contrast in the property panel and in dialogs.
export async function verifyFieldContrast(browser, url) {
  const page = await open(browser, url);
  try {
    const check = async (scope, least) => {
      const fields = await edges(page, `${scope} :is(input, select, textarea)`);
      assert.ok(fields.length >= least, `${scope} shows its fields`);
      for (const { id, edge, panel } of fields) {
        const ratio = contrast(edge, panel);
        assert.ok(ratio >= 3, `${scope} ${id}: field edge is ${ratio.toFixed(2)}:1`);
      }
    };
    await check('.options', 3);
    // The standalone page has no New dialog.
    const react = process.env.PAINT_BROWSER_DIST === '1' ? [['#new', '[role=dialog]:not([popover])', 2]] : [];
    for (const [trigger, dialog, least] of [
      ...react,
      ['#save', '#exportDialog', 3],
      ['#upscale', '#upscaleDialog', 2],
    ]) {
      await page.locator(trigger).click();
      await page.locator(dialog).first().waitFor();
      await check(dialog, least);
      await page.keyboard.press('Escape');
    }
  } finally {
    await page.close();
  }
}

// The canvas ring pairs a light and a dark line, so one of them shows on any image.
export async function verifyCanvasRing(browser, url) {
  const page = await open(browser, url);
  try {
    await page.locator('#stage').focus();
    await page.keyboard.press('Shift');
    const ring = await page.locator('#viewport').evaluate((viewport) => {
      const style = getComputedStyle(viewport, '::after');
      return { light: style.borderTopColor, dark: style.boxShadow.match(/rgb\([^)]*\)/)?.[0] };
    });
    assert.ok(contrast(ring.dark, 'rgb(255, 255, 255)') >= 3, 'The ring shows on a white image');
    assert.ok(contrast(ring.light, 'rgb(0, 0, 0)') >= 3, 'The ring shows on a black image');
    assert.ok(contrast(ring.light, ring.dark) >= 3, 'The two lines differ');
  } finally {
    await page.close();
  }
}
