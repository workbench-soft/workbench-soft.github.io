import assert from 'node:assert/strict';

export async function roomDialogAccessibility(page) {
  const violations = await page.evaluate(async () => {
    const result = await window.axe.run(document.querySelector('[role="dialog"]'), {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
    });
    return result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }));
  });
  assert.deepEqual(violations, [], 'Shared-room dialog passes targeted accessibility checks');
}
