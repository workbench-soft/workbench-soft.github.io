import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { basicPartKinds } from '../src/kinetic/basic-parts.ts';
import { libraryTarget } from './kinetic-library-browser-support.ts';

export async function basicCollectionSmoke(page: Page, startsBasic: boolean, touch = false) {
  const scope = page.getByLabel('Part collection', { exact: true });
  const toggle = page.locator('#basic-collection-toggle');
  const search = page.locator('#parts-search');
  const repeat = page.locator('#repeat-placement');
  const tiles = page.locator('.part[data-kind]:visible');
  const activate = () => (touch ? toggle.tap() : toggle.press('Enter'));
  assert.equal(await scope.inputValue(), startsBasic ? 'basics' : 'all');
  await libraryTarget(page, toggle);
  await libraryTarget(page, page.locator('label[for="repeat-placement"]'));
  assert.equal(await repeat.isChecked(), !startsBasic);
  if (touch) {
    await repeat.tap();
    assert.equal(await repeat.isChecked(), startsBasic);
    await repeat.tap();
    assert.equal(await repeat.isChecked(), !startsBasic);
  }
  if (!startsBasic) await activate();
  assert.equal(await scope.inputValue(), 'basics');
  const kinds = await tiles.evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-kind')));
  assert.deepEqual(kinds, basicPartKinds);
  await search.fill('steel bearing');
  await page.locator('[data-kind="steel"]').waitFor({ state: 'visible' });
  assert.equal(await scope.inputValue(), 'all');
  await activate();
  assert.equal(await scope.inputValue(), 'basics');
  assert.equal(await search.inputValue(), '');
  await activate();
  assert.equal(await scope.inputValue(), 'all');
  assert.ok((await tiles.count()) > basicPartKinds.length);
  if (!touch) assert.equal(await toggle.evaluate((node) => node === document.activeElement), true);
  if (startsBasic) await activate();
}
