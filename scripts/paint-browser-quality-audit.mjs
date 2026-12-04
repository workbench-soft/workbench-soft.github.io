import assert from 'node:assert/strict';

export async function createPaintAudit(page, axe) {
  await page.addScriptTag({ path: axe });
  return async function audit(label) {
    const violations = await page.evaluate(async () => {
      const result = await window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
      });
      return result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }));
    });
    console.log(label + ' accessibility:', JSON.stringify(violations));
    assert.deepEqual(violations, [], label + ' accessibility violations');
  };
}
