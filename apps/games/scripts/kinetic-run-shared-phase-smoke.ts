import assert from 'node:assert/strict';
import type { Page } from 'playwright';

async function phase(pages: readonly Page[], expected: 'RUNNING' | 'PAUSED' | 'EDIT') {
  await Promise.all(
    pages.map((page) =>
      page.waitForFunction((value) => document.getElementById('mode')?.textContent === value, expected),
    ),
  );
}

export async function runSharedPhaseSmoke(a: Page, b: Page) {
  await a.locator('#play').click();
  await phase([a, b], 'RUNNING');
  await b.locator('#pause').click();
  await phase([a, b], 'PAUSED');
  assert.match(await a.locator('#play').innerText(), /Resume/);
  await a.locator('#board').press('Space');
  await phase([a, b], 'RUNNING');
  await a.locator('#reset').click();
  await phase([a, b], 'EDIT');
}
