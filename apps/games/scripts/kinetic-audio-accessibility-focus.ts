import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { visibleControl } from './kinetic-panel-smoke-support.ts';

export async function audioFocus(page: Page, id: string) {
  await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0))));
  const control = page.locator('#' + id);
  const style = await control.evaluate((node) => {
    const css = getComputedStyle(node),
      box = node.getBoundingClientRect();
    const clip = node.closest('.panel-body')?.getBoundingClientRect();
    const ring = Math.max(0, parseFloat(css.outlineWidth) + parseFloat(css.outlineOffset));
    return {
      focused: document.activeElement === node,
      visible: node.matches(':focus-visible'),
      outline: css.outlineStyle,
      width: parseFloat(css.outlineWidth),
      target: [box.width, box.height],
      ring,
      insidePanel:
        !clip ||
        (box.top - ring >= clip.top &&
          box.bottom + ring <= clip.bottom &&
          box.left - ring >= clip.left &&
          box.right + ring <= clip.right),
      clearance: node.matches('input[type="range"]')
        ? [
            box.top - (node.previousElementSibling?.getBoundingClientRect().bottom ?? box.top),
            (node.nextElementSibling?.getBoundingClientRect().top ?? box.bottom) - box.bottom,
          ]
        : [],
    };
  });
  assert.equal(style.insidePanel, true, id + ' and its focus ring stay inside the panel viewport');
  assert.equal(style.focused, true, id + ' keeps keyboard focus');
  assert.equal(style.visible, true, id + ' has keyboard focus styling');
  assert.notEqual(style.outline, 'none');
  assert.ok(style.width >= 2 && style.target.every((value) => value >= 44), id + ' has a visible ring and 44px target');
  assert.ok(
    style.clearance.every((gap) => gap >= style.ring + 1),
    id + ' focus ring clears its label and help',
  );
  await visibleControl(page, control);
}
