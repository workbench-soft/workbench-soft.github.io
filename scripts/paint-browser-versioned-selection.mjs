import assert from 'node:assert/strict';
import { drag } from './paint-browser-move.mjs';
import { select, settled, snapshot, source, sameSource } from './paint-browser-versioned-utils.mjs';

export async function verifyVersionedSelection(owner, editor) {
  await select(owner, 'Pattern');
  const before = await source(owner),
    count = before.layers.length;
  await owner.locator('[data-tool="rectSelect"]').click();
  await drag(owner, { x: 12, y: 22 }, { x: 24, y: 34 });
  await owner.locator('#liftCopy').click();
  await settled(owner, editor);
  const copied = await source(owner);
  assert.equal(copied.layers.length, count + 1);
  assert.ok(
    copied.layers.some((layer) => !before.layers.some((old) => old.id === layer.id) && layer.object?.objectLayer),
  );
  await owner.locator('#undo').click();
  await settled(owner, editor);
  assert.deepEqual(await source(owner), before, 'One shared inverse removes only the copied selection layer');
  await select(owner, 'Pattern');
  await owner.locator('[data-tool="smart"]').click();
  await owner.locator('#smartMethod').selectOption('fast');
  await owner.locator('#smartX').fill('11');
  await owner.locator('#smartY').fill('21');
  await owner.locator('#smartSelectPoint').click();
  await owner.waitForFunction(() => document.querySelector('#status').textContent.includes('Object selected.'));
  await owner.locator('#stage').focus();
  assert.equal(await owner.locator('[data-tool="transform"]').getAttribute('aria-pressed'), 'true');
  await drag(owner, { x: 15, y: 25 }, { x: 35, y: 40 });
    await settled(owner, editor);
  const moved = await source(owner);
  assert.equal(moved.layers.length, count + 1, 'Smart move creates one independently editable object');
  assert.notDeepEqual(moved, before);
  assert.ok((await snapshot(owner)).operations.some((operation) => operation.kind === 'result'));
  await sameSource(owner, editor);
  await owner.locator('#undo').click();
  await settled(owner, editor);
  assert.deepEqual(await source(owner), before, 'One shared inverse restores both repaired source and lifted object');
  await select(owner, 'Pattern');
  await owner.locator('[data-tool="clone"]').click();
  await owner.locator('#size').fill('6');
  await owner.locator('#opacity').fill('100');
  await owner.locator('#sample').click();
  await drag(owner, { x: 15, y: 25 }, { x: 15, y: 25 });
  await drag(owner, { x: 35, y: 45 }, { x: 45, y: 45 });
  await settled(owner, editor);
  assert.equal(
    (await snapshot(owner)).operations.at(-1).kind,
    'patch',
    'Clone on ordinary raster remains a sparse shared patch',
  );
  assert.notDeepEqual(await source(owner), before);
  await owner.locator('#undo').click();
  await settled(owner, editor);
  assert.deepEqual(await source(owner), before);
  await sameSource(owner, editor);
}
