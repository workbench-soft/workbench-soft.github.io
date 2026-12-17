import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { basicPartKinds } from '../src/kinetic/basic-parts.ts';
import { libraryTarget, libraryUniformTiles } from './kinetic-library-browser-support.ts';

export async function basicCollectionSmoke(page: Page, startsBasic: boolean, touch = false) {
  const scope = page.getByLabel('Part collection', { exact: true });
  const toggle = page.locator('#basic-collection-toggle');
  const search = page.locator('#parts-search');
  const repeat = page.locator('#repeat-placement');
  const options = page.locator('#library-options');
  const summary = options.locator('summary');
  const activateOptions = () => (touch ? summary.tap() : summary.press('Enter'));
  const expansion = page.locator('#expand-library');
  const compact = await expansion.isVisible();
  if (compact) {
    assert.equal(await expansion.getAttribute('aria-expanded'), 'false');
    assert.equal(await toggle.count(), 0);
    assert.equal(await repeat.isVisible(), false);
    await libraryTarget(page, expansion);
    await expansion.tap();
    assert.equal(await expansion.getAttribute('aria-expanded'), 'true');
  }
  const tiles = page.locator('.part[data-kind]:visible');
  const activate = () => (touch ? toggle.tap() : toggle.press('Enter'));
  assert.equal(await scope.inputValue(), startsBasic ? 'basics' : 'all');
  await libraryTarget(page, toggle);
  if (startsBasic && !compact) {
    assert.equal(await options.getAttribute('open'), null);
    assert.equal(await repeat.isVisible(), false);
    await libraryTarget(page, summary);
    await activateOptions();
  }
  await libraryTarget(page, page.locator('label[for="repeat-placement"]'));
  assert.equal(await repeat.isChecked(), false);
  if (touch) {
    await repeat.tap();
    assert.equal(await repeat.isChecked(), true);
    await repeat.tap();
    assert.equal(await repeat.isChecked(), false);
  }
  if (startsBasic && !compact) await activateOptions();
  if (!startsBasic) await activate();
  assert.equal(await scope.inputValue(), 'basics');
  const kinds = await tiles.evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-kind')));
  assert.deepEqual(kinds, basicPartKinds);
  await libraryUniformTiles(page);
  if (compact) {
    assert.equal(await options.isVisible(), true);
    await expansion.tap();
    assert.equal(await expansion.getAttribute('aria-expanded'), 'false');
    assert.equal(await repeat.isVisible(), false);
    assert.equal(await toggle.count(), 0);
    await expansion.tap();
    assert.equal(await expansion.getAttribute('aria-expanded'), 'true');
    assert.equal(await scope.inputValue(), 'basics');
  } else {
    assert.equal(await options.getAttribute('open'), null);
    assert.equal(await repeat.isVisible(), false);
  }
  const previews = await page.locator('.part:visible svg[data-preview="basic"][aria-hidden="true"]').count();
  assert.equal(previews, basicPartKinds.length);
  const scopeNode = await scope.elementHandle();
  await search.fill('steel bearing');
  await page.locator('[data-kind="steel"]').waitFor({ state: 'visible' });
  assert.equal(await scope.inputValue(), 'all');
  assert.equal(await scope.evaluate((node, original) => node === original, scopeNode), true);
  assert.equal(await search.evaluate((node) => node === document.activeElement), true);
  await activate();
  assert.equal(await scope.inputValue(), 'basics');
  assert.equal(await search.inputValue(), '');
  await activate();
  assert.equal(await scope.inputValue(), 'all');
  assert.ok((await tiles.count()) > basicPartKinds.length);
  await libraryUniformTiles(page);
  if (!touch) assert.equal(await toggle.evaluate((node) => node === document.activeElement), true);
  await scope.press('Home');
  assert.equal(await scope.inputValue(), 'basics');
  if (compact) assert.equal(await options.isVisible(), true);
  else assert.equal(await options.getAttribute('open'), '');
  assert.equal(await scope.evaluate((node) => node === document.activeElement), true);
  assert.equal(await scope.isVisible(), true);
  if (!compact) await activateOptions();
  if (!startsBasic) await activate();
  await scopeNode?.dispose();
}
