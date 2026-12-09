import assert from 'node:assert/strict';

const scanTimeoutMs = 15_000;

export async function createPaintAudit(page, axe) {
  await page.addScriptTag({ path: axe });
  return (label) => auditPaintAccessibility(page, label);
}

export async function auditPaintAccessibility(target, label) {
  let timer;
  const deadline = new Promise((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`${label} accessibility scan timed out after ${scanTimeoutMs} ms`)),
      scanTimeoutMs,
    );
  });
  try {
    const scan = target.evaluate(async (element) => {
      const result = await window.axe.run(element ?? document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
      });
      return result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }));
    });
    const violations = await Promise.race([scan, deadline]);
    console.log(label + ' accessibility:', JSON.stringify(violations));
    assert.deepEqual(violations, [], label + ' accessibility violations');
  } finally {
    clearTimeout(timer);
  }
}
