import assert from 'node:assert/strict';

export async function roomDialogLayout(page, dialog) {
  assert.ok(
    await dialog.evaluate((element) => {
      const bounds = element.getBoundingClientRect();
      return bounds.left >= 0 && bounds.right <= innerWidth && element.scrollWidth <= element.clientWidth;
    }),
    'Dialog reflows without horizontal scrolling',
  );
  const targets = await dialog.locator('button, input, select, textarea').evaluateAll((elements) =>
    elements
      .filter((element) => !element.disabled)
      .map((element) => {
        const target = element.type === 'checkbox' ? element.closest('label') : element;
        const bounds = target.getBoundingClientRect();
        return {
          label: element.getAttribute('aria-label') ?? element.textContent,
          width: bounds.width,
          height: bounds.height,
        };
      }),
  );
  assert.ok(targets.length > 0);
  assert.deepEqual(
    targets.filter(({ width, height }) => width < 24 || height < 24),
    [],
    'Controls meet 24px targets',
  );
  assert.ok(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches));
  assert.equal(
    await dialog.evaluate((element) => element.getAnimations({ subtree: true }).length),
    0,
    'Reduced-motion dialogs and confirmations have no running animations',
  );
}

export async function roomFieldContrast(dialog) {
  const ratios = await dialog.locator('input[type="text"], textarea, select').evaluateAll((elements) => {
    const luminance = (color) => {
      const channels = color
        .match(/[\d.]+/g)
        .slice(0, 3)
        .map(Number)
        .map((channel) => {
          const value = channel / 255;
          return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
        });
      return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
    };
    return elements.flatMap((element) => {
      const style = getComputedStyle(element);
      const panel = getComputedStyle(element.closest('[role="dialog"]')).backgroundColor;
      const border = luminance(style.borderTopColor);
      return [panel, style.backgroundColor].map((color) => {
        const adjacent = luminance(color);
        return (Math.max(border, adjacent) + 0.05) / (Math.min(border, adjacent) + 0.05);
      });
    });
  });
  assert.ok(ratios.length > 0 && ratios.every((ratio) => ratio >= 3), 'Field boundaries have at least 3:1 contrast');
}
