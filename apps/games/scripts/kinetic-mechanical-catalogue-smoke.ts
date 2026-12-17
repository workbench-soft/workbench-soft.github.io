import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { AUTHORED_LEVELS, authoredId } from '../src/shared/machine-authored-public.ts';
import { blueprintForkPayload } from '../src/shared/machine-blueprint-backup.ts';
import { levelBlueprint } from '../src/shared/machine-levels.ts';
import { connected, place, waitForPhase } from './kinetic-smoke-helpers.ts';
import { openPanel } from './kinetic-panel-smoke-support.ts';

export async function mechanicalCatalogueSmoke(source: Page) {
  const browser = source.context().browser();
  assert.ok(browser);
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto(new URL('/games/kinetic/', source.url()).href);
    const title = 'One-way shelf workshop';
    const index = AUTHORED_LEVELS.findIndex((level) => level.title === title);
    assert.ok(index >= 0);
    const level = authoredId(index);
    const payload = blueprintForkPayload({
      schemaVersion: 1,
      catalogVersion: 1,
      name: title,
      savedAt: Date.now(),
      level,
      design: levelBlueprint(level),
    });
    const response = await page.evaluate(async (data) => {
      const result = await fetch('/games/ws/machine-private/fork', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      return { status: result.status, room: (await result.json()).room as string };
    }, payload);
    assert.equal(response.status, 201);
    assert.match(response.room, /^[a-f0-9]{24}$/);
    const url = new URL('/games/kinetic/', source.url());
    url.searchParams.set('room', 'p-' + response.room);
    await page.goto(url.href);
    await connected(page);
    await page.locator('#objective-title').getByText(title, { exact: true }).waitFor();
    await openPanel(page, 'library');
    const tile = page.locator('[data-kind="oneWayShelf"]');
    await tile.waitFor({ state: 'visible' });
    assert.equal(await tile.locator('svg').isVisible(), true);
    await place(page, 'oneWayShelf', 'One-way shelf', 480, 300);
    await page.locator('#play').click();
    await page.locator('#victory').waitFor({ state: 'visible' });
    await page.locator('#reset').click();
    await waitForPhase(page, 'EDIT');
    await page.locator('#part-picker option').filter({ hasText: 'One-way shelf' }).waitFor({ state: 'attached' });
  } finally {
    await context.close();
  }
}
