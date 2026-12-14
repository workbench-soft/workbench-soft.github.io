import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { openPanel, paint } from './kinetic-panel-smoke-support.ts';

export async function libraryInputPaint(page: Page, query: string) {
  const painted = page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        document.getElementById('parts-search')!.addEventListener(
          'input',
          () => {
            const start = performance.now();
            requestAnimationFrame(() => requestAnimationFrame(() => resolve(performance.now() - start)));
          },
          { once: true, capture: true },
        );
      }),
  );
  await page.locator('#parts-search').fill(query);
  return painted;
}

// Measures the actual mounted catalogue through native input. No catalogue or app state is injected.
export async function libraryProfile(page: Page) {
  await openPanel(page, 'library');
  const search = page.locator('#parts-search');
  const original = await search.inputValue();
  const expanded = await page
    .locator('.part-info details[open] > summary:visible')
    .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('aria-label') ?? '').filter(Boolean));
  const openCard = await page
    .locator('.part-about-trigger[aria-expanded="true"]')
    .evaluateAll((nodes) => nodes[0]?.getAttribute('aria-label') ?? '');
  const rows = await page.locator('.part-tile').count();
  const samples: { query: string; inputToPaintMs: number; visible: number }[] = [];
  const nodes = await page.locator('#parts-library').evaluate((root) => root.querySelectorAll('*').length);
  try {
    if (openCard) await page.locator('.part-about-header button').click();
    for (const name of expanded) await page.getByLabel(name, { exact: true }).click();
    for (const query of Array.from({ length: 3 }, () => [
      'm',
      'mo',
      'motor',
      '',
      'wood',
      'lift',
      'no-such-part',
      '',
    ]).flat()) {
      if ((await search.inputValue()) === query) continue;
      const inputToPaintMs = await libraryInputPaint(page, query);
      samples.push({ query, inputToPaintMs, visible: await page.locator('.part-tile:visible').count() });
      assert.equal(await search.evaluate((node) => node === document.activeElement), true);
      assert.equal(await page.locator('.part-tile').count(), rows, 'Filtering retains keyed catalogue rows');
    }
  } finally {
    await search.fill(original);
    for (const name of expanded) {
      const summary = page.getByLabel(name, { exact: true });
      if ((await summary.locator('..').getAttribute('open')) === null) await summary.click();
    }
    if (openCard) await page.getByLabel(openCard, { exact: true }).click();
    else await search.focus();
    await paint(page);
  }
  const times = samples.map((sample) => sample.inputToPaintMs).toSorted((a, b) => a - b);
  return {
    fixture: 'actual mounted catalogue',
    catalogueRows: rows,
    domElements: nodes,
    medianInputToPaintMs: times[Math.floor(times.length / 2)],
    p95InputToPaintMs: times[Math.ceil(times.length * 0.95) - 1],
    maximumInputToPaintMs: times.at(-1),
    samples,
  };
}
