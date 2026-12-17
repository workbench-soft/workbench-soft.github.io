import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { libraryInputPaint } from './kinetic-library-profile.ts';

// Supplement only: 256 replicas of actual SVG tile DOM in a separate page, without Preact or room state.
// This measures DOM/layout scaling, not a 256-kind production catalogue or component reconciliation.
export async function libraryDomStress(source: Page) {
  const tiles = await source.locator('.part-tile').evaluateAll((nodes) => nodes.map((node) => node.outerHTML));
  const css = await source.evaluate(() =>
    Array.from(document.styleSheets)
      .flatMap((sheet) => {
        try {
          return Array.from(sheet.cssRules).map((rule) => rule.cssText);
        } catch {
          return [];
        }
      })
      .join('\n'),
  );
  assert.ok(tiles.length > 0);
  const page = await source.context().newPage();
  try {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.setContent(
      '<!doctype html><html lang="en"><title>Synthetic library DOM stress</title><style>' +
        css +
        '</style><body style="display:block;height:100vh;overflow:hidden"><main style="display:block;width:300px;height:100vh;overflow:auto;padding:16px">' +
        '<h1>Synthetic DOM stress</h1><label for="parts-search">Find replicas</label>' +
        '<input id="parts-search" type="search"><div id="parts-library" class="parts"></div></main></body></html>',
    );
    const mounted = await page.evaluate((html) => {
      const root = document.getElementById('parts-library')!;
      const start = performance.now();
      const fragment = document.createDocumentFragment();
      for (let index = 0; index < 256; index++) {
        const template = document.createElement('template');
        template.innerHTML = html[index % html.length];
        const tile = template.content.firstElementChild as HTMLElement;
        for (const node of [tile, ...tile.querySelectorAll<HTMLElement>('*')]) {
          if (node === tile || node.classList.contains('part')) node.hidden = false;
          if (node instanceof HTMLDetailsElement) node.open = false;
          if (node.id) node.id = 'replica-' + index + '-' + node.id;
          for (const attribute of ['aria-describedby', 'aria-labelledby', 'for']) {
            const value = node.getAttribute(attribute);
            if (value)
              node.setAttribute(
                attribute,
                value
                  .split(' ')
                  .map((id) => 'replica-' + index + '-' + id)
                  .join(' '),
              );
          }
        }
        fragment.append(tile);
      }
      root.append(fragment);
      const height = root.getBoundingClientRect().height;
      const mountDomLayoutMs = performance.now() - start;
      const rows = Array.from(root.children) as HTMLElement[];
      document.getElementById('parts-search')!.addEventListener('input', (event) => {
        const query = (event.target as HTMLInputElement).value.toLowerCase();
        for (const row of rows) row.hidden = !row.textContent?.toLowerCase().includes(query);
      });
      return { rows: rows.length, elements: root.querySelectorAll('*').length, height, mountDomLayoutMs };
    }, tiles);
    const samples: number[] = [];
    for (const query of ['motor', '', 'wood', 'no-such-replica', ''])
      samples.push(await libraryInputPaint(page, query));
    return { fixture: 'synthetic cloned DOM; no Preact commit or room', ...mounted, inputToPaintMs: samples };
  } finally {
    await page.close();
  }
}
