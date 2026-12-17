import assert from 'node:assert/strict';

// Every control must be reachable and at least 44 px tall, with no sideways scrolling.
export async function verifyLiquifyPanelLayout(page, dialog, sizes) {
  for (const size of sizes) {
    await page.setViewportSize(size);
    const label = `${size.width}x${size.height}`;
    const layout = await dialog.evaluate((element) => ({
      overflow: element.scrollWidth - element.clientWidth,
      pageOverflow: document.documentElement.scrollWidth - innerWidth,
      small: [...element.querySelectorAll('button, select')]
        .filter((control) => control.getBoundingClientRect().height < 43.5)
        .map((control) => control.textContent),
      box: element.getBoundingClientRect().toJSON(),
    }));
    assert.ok(layout.overflow <= 0 && layout.pageOverflow <= 0, 'No sideways scrolling at ' + label);
    assert.deepEqual(layout.small, [], 'Control height at ' + label);
    assert.ok(layout.box.top >= 0 && layout.box.bottom <= size.height, 'The dialog fits at ' + label);
    await dialog.getByRole('button', { name: 'Apply', exact: true }).scrollIntoViewIfNeeded();
    const violations = await page.evaluate(async () => {
      const { violations } = await window.axe.run('[role="dialog"]');
      return violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }));
    });
    assert.deepEqual(violations, [], 'Accessibility at ' + label);
    if (process.env.PAINT_LIQUIFY_SHOTS) {
      await dialog.evaluate((element) => (element.scrollTop = 0));
      await page.screenshot({ path: `${process.env.PAINT_LIQUIFY_SHOTS}/liquify-${label}.png` });
    }
  }
  await page.setViewportSize(sizes[0]);
}
