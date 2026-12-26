import assert from 'node:assert/strict';

const sizes = [
  { width: 390, height: 844 },
  { width: 844, height: 390 },
];
const controls = 'button, input, select, textarea, summary, a[href], [role=button], [role=slider], [role=tab]';
const overlay = '[role=dialog]:not([popover]), dialog[open], [popover]:popover-open';

// A tap on a label reaches its checkbox, so the label is the target there.
const smallTargets = (page, scope) =>
  page.evaluate(
    ([within, list]) => {
      const roots = [...document.querySelectorAll(within)].filter((root) => root.checkVisibility());
      const found = roots.flatMap((root) => [...root.querySelectorAll(list)]);
      const shown = found.filter((control) => control.checkVisibility({ visibilityProperty: true }));
      const small = shown.flatMap((control) => {
        const toggle = control.matches('[type=checkbox], [type=radio]');
        const box = ((toggle && control.closest('label')) || control).getBoundingClientRect();
        if (box.width >= 43.5 && box.height >= 43.5) return [];
        const name = control.id || control.getAttribute('aria-label') || control.textContent.trim().slice(0, 30);
        return [`${name}: ${box.width.toFixed(0)}x${box.height.toFixed(0)}`];
      });
      return { count: shown.length, small };
    },
    [scope, controls],
  );

const editorDialogs = ['#save', '#recentFiles', '#upscale', '#aiFillSelection'];
const reactDialogs = ['#new', '#layerRename', '#colorCorrection', '#tiltShift', '#liquify', '#shortcutHelpButton'];
const roomDialogs = ['Share', 'Join', 'Saved shared projects'];

async function openEditor(browser, url, viewport) {
  const page = await browser.newPage({ viewport, hasTouch: true, isMobile: true });
  await page.goto(url);
  await page.locator('#layerList .layer-row').first().waitFor();
  const heading = page.locator('.brand [role="heading"][aria-level="1"]');
  assert.ok(await heading.evaluate((node) => node.checkVisibility()), 'A screen reader finds the main heading');
  return page;
}

async function checkDialog(browser, url, viewport, trigger) {
  const page = await openEditor(browser, url, viewport);
  try {
    if (trigger === '#aiFillSelection') await page.locator('#all').click();
    const button = trigger.startsWith('#')
      ? page.locator(trigger)
      : page.getByRole('button', { name: trigger, exact: true });
    await button.click();
    await page.locator(overlay).first().waitFor();
    // Closed groups hold controls too.
    await page.evaluate((scope) => {
      for (const group of document.querySelectorAll(scope))
        for (const details of group.querySelectorAll('details')) details.open = true;
    }, overlay);
    const { count, small } = await smallTargets(page, overlay);
    const label = `${trigger} at ${viewport.width}x${viewport.height}`;
    assert.ok(count > 0, `${label} shows its controls`);
    return small.map((line) => `${label}: ${line}`);
  } finally {
    await page.close();
  }
}

// P21 and the design rules: a coarse pointer gets targets of 44 by 44 px.
export async function verifyTouchTargets(browser, url) {
  const react = process.env.PAINT_BROWSER_DIST === '1' ? [...reactDialogs, ...roomDialogs] : [];
  const small = [];
  for (const viewport of sizes) {
    const page = await openEditor(browser, url, viewport);
    const editor = await smallTargets(page, 'body');
    assert.ok(editor.count > 60, 'The editor shows its controls');
    small.push(...editor.small.map((line) => `editor at ${viewport.width}x${viewport.height}: ${line}`));
    await page.close();
    const checks = [...editorDialogs, ...react].map((trigger) => checkDialog(browser, url, viewport, trigger));
    small.push(...(await Promise.all(checks)).flat());
  }
  assert.deepEqual(small, [], 'Touch targets are at least 44 px');
}
