import assert from 'node:assert/strict';
import type { Page } from 'playwright';

export async function forkSmoke(page: Page) {
  const original = page.url();
  const result = await page.evaluate(async () => {
    const response = await fetch('/games/ws/machine-private/fork', {
      method: 'POST',
      body: JSON.stringify({
        schemaVersion: 1,
        catalogVersion: 1,
        level: -1,
        won: true,
        design: { parts: [{ id: 'fork-ball', kind: 'ball', x: 200, y: 200, a: 0 }], links: [] },
      }),
    });
    return { status: response.status, data: await response.json() };
  });
  assert.equal(result.status, 201);
  assert.equal(result.data.member.role, 'owner');
  const room = 'p-' + result.data.room;
  const url = new URL(original);
  url.search = '?room=' + room;
  url.hash = '';
  await page.goto(url.href);
  const connected = () => page.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
  await connected();
  assert.equal(await page.locator('#count').textContent(), '1 / 240');
  assert.equal(await page.locator('#victory').isVisible(), false);
  await page.reload();
  await connected();
  assert.equal(await page.locator('#count').textContent(), '1 / 240');
  const context = await page.context().browser()!.newContext();
  try {
    const other = await context.newPage();
    await other.goto(original);
    const denied = await other.evaluate(async (id) => {
      const response = await fetch('/games/ws/machine-private/' + id + '/membership', { method: 'POST' });
      return response.status;
    }, result.data.room);
    assert.equal(denied, 403);
  } finally {
    await context.close();
    await page.goto(original);
    await connected();
  }
}
