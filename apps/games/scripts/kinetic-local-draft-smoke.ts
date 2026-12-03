import assert from 'node:assert/strict';
import type { Page } from 'playwright';

export async function localDraftSmoke(page: Page) {
  const context = await page.context().browser()!.newContext();
  try {
    const workshop = await context.newPage();
    const url = new URL(page.url());
    url.search = '?new=1';
    url.hash = '';
    await workshop.goto(url.href);
    const ready = (status: string) =>
      workshop.waitForFunction((value) => document.getElementById('status')?.textContent === value, status);
    await ready('Connected');
    const original = workshop.url();
    const originalCount = await workshop.locator('#count').textContent();
    const panel = workshop.locator('#local-drafts-panel');
    await panel.locator('summary').click();
    await panel.getByRole('button', { name: 'New local sandbox' }).click();
    await workshop.waitForURL((value) => value.searchParams.has('draft'));
    await ready('Local draft');
    const draft = workshop.url();
    const before = Number((await workshop.locator('#count').textContent())?.split(' / ')[0]);
    await context.setOffline(true);
    await workshop.locator('[data-kind="ball"]').click();
    await workshop.locator('#place-center').click();
    const expected = (before + 1) + ' / 240';
    await workshop.waitForFunction((count) => document.getElementById('count')?.textContent === count, expected);
    await workshop.locator('#save-status[data-status="local-saved"]').waitFor();
    assert.equal(await workshop.locator('#play').isEnabled(), false);
    assert.equal(await workshop.locator('#share').isEnabled(), false);
    await context.setOffline(false);
    await workshop.reload();
    await ready('Local draft');
    assert.equal(workshop.url(), draft);
    assert.equal(await workshop.locator('#count').textContent(), (before + 1) + ' / 240');
    await panel.locator('summary').click();
    const saved = panel.locator('li').filter({ hasText: 'Revision 1' });
    workshop.once('dialog', (dialog) => void dialog.accept());
    await saved.getByRole('button', { name: 'Publish private copy' }).click();
    await workshop.waitForURL((value) => value.searchParams.get('room')?.startsWith('p-') === true);
    await ready('Connected');
    assert.equal(await workshop.locator('#count').textContent(), (before + 1) + ' / 240');
    await workshop.goto(original);
    await ready('Connected');
    assert.equal(await workshop.locator('#count').textContent(), originalCount);
  } finally {
    await context.close();
  }
}
