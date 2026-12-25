import assert from 'node:assert/strict';
import { drag } from './paint-browser-move.mjs';
import { projectAdmissionFixture } from './paint-browser-project-admission-fixture.mjs';
import { openAdmissionFile, readAdmissionPixels } from './paint-browser-project-admission-state.mjs';

const recentId = (page) => page.evaluate(() => sessionStorage.getItem('paint-recent-project'));
// The tabs are German, so each message comes from the German catalog.
const saved = (page, name) =>
  page.waitForFunction(
    (name) => document.querySelector('#recoveryStatus').textContent.startsWith(`Lokal gespeichert: ${name}. `),
    name,
  );
const reopened = (page) =>
  page.waitForFunction(() => document.querySelector('#status').textContent === 'Letztes Projekt mit Verlauf geöffnet.');

async function stroke(page, color, y) {
  await page.locator('[data-tool="brush"]').click();
  await page.locator('#size').fill('4');
  await page.locator('#brushFeather').fill('0');
  await page.locator('#color').fill(color);
  await drag(page, { x: 5, y }, { x: 32, y });
  return readAdmissionPixels(page);
}

// W04.2: a duplicated tab copies the session, so both tabs start on one durable project.
export async function verifyRecoveryTwoTabs(browser, url) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'de-DE' });
  const errors = [];
  context.on('page', (page) => page.on('pageerror', (error) => errors.push(error.message)));
  try {
    const first = await context.newPage();
    await first.goto(url);
    await first.locator('#layerList .layer-row').first().waitFor();
    await openAdmissionFile(first, await projectAdmissionFixture(first), 'tabs.paint.json');
    await saved(first, 'tabs.paint.json');
    const id = await recentId(first);
    const second = await context.newPage();
    await second.addInitScript((id) => {
      if (!sessionStorage.getItem('paint-recent-project')) sessionStorage.setItem('paint-recent-project', id);
    }, id);
    await second.goto(url);
    await reopened(second);
    const original = await readAdmissionPixels(second);

    const mine = await stroke(first, '#ff0000', 16);
    await first.waitForFunction(() => !document.querySelector('#recoveryStatus').textContent.startsWith('Saving'));
    await saved(first, 'tabs.paint.json');
    const other = await stroke(second, '#0000ff', 24);
    await saved(second, 'tabs.paint.json (2)');
    await second.locator('#status', { hasText: 'als eigene Kopie' }).waitFor();
    assert.equal(await recentId(first), id, 'the first tab keeps the project');
    assert.notEqual(await recentId(second), id, 'the second tab gets its own project');

    // Later saves of both tabs stay in their own records.
    const mineAgain = await stroke(first, '#00ff00', 8);
    await saved(first, 'tabs.paint.json');
    await first.waitForTimeout(600);
    for (const [page, expected, previous] of [
      [first, mineAgain, mine],
      [second, other, original],
    ]) {
      await page.reload();
      await reopened(page);
      assert.deepEqual(await readAdmissionPixels(page), expected, 'each tab reopens its exact work');
      await page.locator('#undo').click();
      assert.deepEqual(await readAdmissionPixels(page), previous, 'each tab keeps its own history');
    }
    await second.locator('#recentFiles').click();
    await second.getByRole('button', { name: 'tabs.paint.json öffnen', exact: true }).waitFor();
    assert.deepEqual(errors, []);
    console.log('Two tabs on one project keep both results, histories and identities');
  } finally {
    await context.close();
  }
}
