import assert from 'node:assert/strict';
import type { Browser, Locator, Page } from 'playwright';
import { connected } from './kinetic-smoke-helpers.ts';
import { newLocalProject, openLocalProjects } from './kinetic-local-project-support.ts';
import { openPanel } from './kinetic-panel-smoke-support.ts';

/** Text that would add an element and run a script if any screen treated it as markup. */
export const HOSTILE = '<img src=x onerror="window.pwned=1"><script>window.pwned=1</script>';

export async function shownAsText(page: Page, text: Locator) {
  await text.first().waitFor();
  assert.equal(await page.locator('img[src="x"]').count(), 0, 'Names never become elements');
  const scripts = await page.locator('script').evaluateAll((all) => all.map((script) => script.textContent));
  assert.ok(!scripts.some((script) => script === 'window.pwned=1'), 'Names never become scripts');
  assert.equal(await page.evaluate(() => 'pwned' in window), false, 'Names never run');
}

const watched = async (browser: Browser, errors: string[]) => {
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  page.on('pageerror', (error) => errors.push(error.message));
  return page;
};

// S02: the names people type reach other people's screens and files. Custom missions are in their own journey.
export async function scriptTextSmoke(browser: Browser, origin: string) {
  const errors: string[] = [];
  const [author, peer, local] = [
    await watched(browser, errors),
    await watched(browser, errors),
    await watched(browser, errors),
  ];
  try {
    await author.goto(origin + '/games/kinetic/?new=1');
    await connected(author);
    await peer.goto(author.url());
    await connected(peer);
    for (const page of [author, peer]) await openPanel(page, 'inspector');
    await author.getByLabel('Snapshot name').fill('<img src=x onerror=pwned=1>');
    await author.getByRole('button', { name: 'Save snapshot' }).click();
    // The room drops the angle brackets as well.
    for (const page of [author, peer])
      await shownAsText(page, page.locator('.room-snapshots strong', { hasText: 'img src=x onerror=pwned=1' }));

    const backups = author.locator('#blueprint-backups-panel');
    await backups.locator('summary').click();
    const design = { parts: [{ id: 'ball', kind: 'ball', x: 0, y: 0, a: 0 }], links: [] };
    const file = { schemaVersion: 1, catalogVersion: 1, name: HOSTILE, savedAt: 1, level: -1, design };
    await backups.getByLabel('Import blueprint', { exact: true }).setInputFiles({
      name: HOSTILE + '.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(file)),
    });
    await backups.getByRole('button', { name: 'Import as separate backup', exact: true }).click();
    await shownAsText(author, backups.locator('li', { hasText: HOSTILE }));

    await local.goto(origin + '/games/kinetic/?draft=invalid');
    await newLocalProject(local, HOSTILE);
    await shownAsText(local, (await openLocalProjects(local)).getByText(HOSTILE));
    assert.deepEqual(errors, []);
  } finally {
    await Promise.all([author, peer, local].map((page) => page.context().close()));
  }
}
