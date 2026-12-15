import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { Blueprint } from '../src/shared/machine.ts';
import { constructionBlocker } from '../src/shared/machine-construction-blocker.ts';
import { selectGroup } from './kinetic-group-support.ts';
import { connected } from './kinetic-smoke-helpers.ts';
import { newLocalProject, localReady } from './kinetic-local-project-support.ts';
import { openClipboardText } from './kinetic-fragment-fallback-smoke.ts';
import { exportedLocalFragment } from './kinetic-fragment-project-support.ts';
import { assertFragmentClone } from './kinetic-fragment-shape.ts';
import { fragmentShot, fragmentText, fragmentSelection } from './kinetic-fragment-support.ts';

const saved = (page: Page) => page.locator('#save-status[data-status="local-saved"]').waitFor({ state: 'attached' });
const settled = async (page: Page, text: string) => {
  await saved(page);
  await page.locator('#clipboard-status').filter({ hasText: text }).waitFor({ state: 'attached' });
};

export async function fragmentLocalSmoke(source: Page, fragment: Blueprint) {
  const context = await source
    .context()
    .browser()!
    .newContext({ acceptDownloads: true, viewport: { width: 1280, height: 800 } });
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(source.url()).origin });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(new URL('/games/kinetic/?new=1', source.url()).href);
    await connected(page);
    await newLocalProject(page, 'Fragment local acceptance');
    await saved(page);
    let sockets = 0;
    page.on('websocket', () => sockets++);
    const seed = await exportedLocalFragment(page);
    await selectGroup(
      page,
      seed.parts.map((part) => part.id),
    );
    await page.locator('#delete').click();
    await settled(page, 'Deleted');
    assert.deepEqual(await exportedLocalFragment(page), { parts: [], links: [] });
    await openClipboardText(page);
    await page.locator('#clipboard-text').fill(fragmentText(fragment));
    await page.locator('#paste-text').click();
    await settled(page, 'Pasted 8 parts');
    const pasted = await exportedLocalFragment(page);
    assertFragmentClone(fragment, pasted, { parts: [], links: [] });
    await fragmentSelection(
      page,
      pasted.parts.map((part) => part.id),
    );
    await page.locator('#duplicate').click();
    await settled(page, 'Duplicated 8 parts');
    const duplicate = await exportedLocalFragment(page);
    const added = { parts: duplicate.parts.slice(8), links: duplicate.links.slice(pasted.links.length) };
    const { dx, dy } = assertFragmentClone(pasted, added, pasted);
    assert.ok(Math.hypot(dx, dy) > 0, 'Duplicate uses a nonzero rigid translation');
    assert.equal(constructionBlocker(pasted, added.parts), undefined, 'Duplicate clears the original mechanism');
    assert.deepEqual(duplicate, { parts: [...pasted.parts, ...added.parts], links: [...pasted.links, ...added.links] });
    await fragmentSelection(
      page,
      added.parts.map((part) => part.id),
    );
    await page.locator('#delete').click();
    await settled(page, 'Deleted 8 parts');
    assert.deepEqual(await exportedLocalFragment(page), pasted);
    await selectGroup(
      page,
      pasted.parts.map((part) => part.id),
    );
    await page.locator('#copy-selection').click();
    await page.locator('#clipboard-status').filter({ hasText: 'Copied 8 parts' }).waitFor({ state: 'attached' });
    await page.locator('#paste-selection').click();
    await settled(page, 'Pasted 8 parts');
    const final = await exportedLocalFragment(page);
    assertFragmentClone(pasted, { parts: final.parts.slice(8), links: final.links.slice(pasted.links.length) }, pasted);
    assert.equal(constructionBlocker(pasted, final.parts.slice(8)), undefined, 'Paste clears the original mechanism');
    await page.reload();
    await localReady(page);
    await saved(page);
    assert.deepEqual(await exportedLocalFragment(page), final, 'Reload retains exact committed fragment IDs and links');
    assert.equal(sockets, 0, 'Local bulk edits and reload open no room connection');
    assert.deepEqual(errors, []);
    await fragmentShot(page, 'local-project-persisted');
  } finally {
    await context.close();
  }
}
