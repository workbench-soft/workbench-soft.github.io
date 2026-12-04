import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { fragmentDesign } from '../src/shared/machine-fragment-fixture.ts';
import { selectGroup } from './kinetic-group-support.ts';
import { connected } from './kinetic-smoke-helpers.ts';
import { newLocalProject, localReady, localSaved } from './kinetic-local-project-support.ts';
import { localGroupSnapshot, restoreLocalGroup } from './kinetic-local-group-support.ts';
import { pasteFragmentText } from './kinetic-fragment-text-paste.ts';
import { arrangedDesign, arrangeShot, openArrange } from './kinetic-arrange-support.ts';
import { assertArrangement } from './kinetic-arrange-shape.ts';

export async function arrangeLocalSmoke(source: Page) {
  const context = await source
    .context()
    .browser()!
    .newContext({ acceptDownloads: true, viewport: { width: 1280, height: 800 } });
  const page = await context.newPage(),
    errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(new URL('/games/kinetic/?new=1', source.url()).href);
    await connected(page);
    await newLocalProject(page, 'Arrangement local acceptance');
    await localSaved(page);
    let sockets = 0;
    page.on('websocket', () => sockets++);
    const seed = await localGroupSnapshot(page);
    if (seed.design.parts.length) {
      await selectGroup(
        page,
        seed.design.parts.map((part) => part.id),
      );
      await page.locator('#delete').click();
      await localSaved(page);
    }
    await pasteFragmentText(page, fragmentDesign());
    await page.locator('#clipboard-status').filter({ hasText: 'Pasted 7 parts' }).waitFor();
    const before = await localGroupSnapshot(page),
      ids = before.design.parts.slice(0, 6).map((part) => part.id);
    await selectGroup(page, ids);
    await openArrange(page);
    await page.locator('#arrange-angle').fill('90');
    await page.locator('#apply-arrange-angle').click();
    const after = await localGroupSnapshot(page),
      operation = { t: 'rotate', angle: Math.PI / 2 } as const;
    assert.equal(after.rev, before.rev + 1, 'One complete local arrangement creates one saved revision');
    assert.deepEqual(after.design, arrangedDesign(before.design, ids, operation));
    assertArrangement(before.design, after.design, ids, operation);
    await page.reload();
    await localReady(page);
    assert.deepEqual(await localGroupSnapshot(page), after, 'Reload keeps the exact committed local arrangement');
    await restoreLocalGroup(page, before.rev, before.design.parts.length);
    const restored = await localGroupSnapshot(page);
    assert.equal(restored.rev, after.rev + 1);
    assert.deepEqual(restored.design, before.design, 'Saved revision recovery restores exact original poses and links');
    assert.equal(sockets, 0, 'Local arrangements, reload and recovery do not open room connections');
    assert.deepEqual(errors, []);
    await arrangeShot(page, 'local-project-restored');
  } finally {
    await context.close();
  }
}
