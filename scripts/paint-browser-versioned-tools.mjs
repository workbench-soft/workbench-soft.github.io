import assert from 'node:assert/strict';
import { draw, digest } from './paint-browser-collaboration-utils.mjs';
import { select, settled, snapshot, source, sameSource, rename } from './paint-browser-versioned-utils.mjs';

export async function verifyVersionedLayers(owner, editor) {
  await owner.locator('#layerAdd').click();
  await settled(owner, editor);
  const added = (await source(owner)).layers.at(-1).id;
  await draw(owner, '#ff5500', { x: 12, y: 46 }, { x: 36, y: 46 });
  await settled(owner, editor);
  await owner.locator('#layerDuplicate').click();
  await settled(owner, editor);
  const duplicated = (await source(owner)).layers.at(-1).id;
  assert.notEqual(added, duplicated);
  assert.equal((await source(owner)).layers.length, 5);
  await rename(owner, 'Peer-visible duplicate');
  await settled(owner, editor);
  await owner.locator('#layerOpacity').fill('55');
  await owner.locator('#layerOpacity').dispatchEvent('change');
  await settled(owner, editor);
  await owner.locator('#layerBlend').selectOption('multiply');
  await settled(owner, editor);
  await owner.locator('#layerDown').click();
  await settled(owner, editor);
  assert.equal((await source(owner)).layers.at(-2).id, duplicated);
  await owner.locator('#layerUp').click();
  await settled(owner, editor);
  await owner.locator('#layerDelete').click();
  await settled(owner, editor);
  assert.equal((await source(owner)).layers.length, 4);
  assert.equal((await snapshot(owner)).layers.find((layer) => layer.id === duplicated).deleted, true);
  await owner.locator('#undo').click();
  await settled(owner, editor);
  assert.equal((await source(owner)).layers.find((layer) => layer.id === duplicated).opacity, 0.55);
  await owner.locator('#redo').click();
  await settled(owner, editor);
  const before = await digest(owner);
  await owner.locator('#layerMerge').click();
  await settled(owner, editor);
  assert.equal((await source(owner)).layers.length, 3);
  assert.equal(await digest(owner), before, 'Merge preserves the rendered artwork');
  await owner.locator('#undo').click();
  await settled(owner, editor);
  assert.equal((await source(owner)).layers.length, 4);
  await sameSource(owner, editor);
}

export async function verifyVersionedObjects(owner, editor) {
  const initial = await source(owner);
  const text = initial.layers.find((layer) => layer.object?.text);
  const original = initial.layers.find((layer) => layer.object?.originalRaster);
  assert.ok(text.object.text.bold && text.object.text.italic);
  assert.equal(original.object.originalRaster.width, 160);
  assert.equal(original.object.originalRaster.height, 80);
  await select(owner, text.name);
  await owner.locator('[data-tool="text"]').click();
  await owner.locator('#editText').click();
  const dialog = owner.getByRole('dialog', { name: 'Edit text layer' });
  await dialog.getByRole('textbox', { name: 'Text', exact: true }).fill('Edited');
  await dialog.getByRole('button', { name: 'Apply text' }).click();
  await dialog.waitFor({ state: 'hidden' });
  await settled(owner, editor);
  const edited = (await source(owner)).layers.find((layer) => layer.id === text.id);
  assert.equal(edited.object.text.value, 'Edited');
  assert.equal(edited.object.text.bold, true);
  const operations = (await snapshot(owner)).operations.length;
  await draw(owner, '#aa22cc', { x: 2, y: 2 }, { x: 30, y: 2 });
  await settled(owner, editor);
  const rasterized = (await snapshot(owner)).operations;
  assert.equal(rasterized.length, operations + 1, 'Rasterizing styled text publishes one immutable result');
  assert.equal(rasterized.at(-1).kind, 'result');
  assert.equal((await source(owner)).layers.find((layer) => layer.id === text.id).object.text, null);
  await owner.locator('#undo').click();
  await settled(owner, editor);
  assert.deepEqual(
    (await source(owner)).layers.find((layer) => layer.id === text.id),
    edited,
  );
  await select(owner, original.name);
  await owner.locator('[data-tool="transform"]').click();
  await owner.locator('#snapEnabled').uncheck();
  await owner.locator('#moveAutoSelect').uncheck();
  await owner.locator('#stage').focus();
  await owner.keyboard.press('Shift+ArrowRight');
  await settled(owner, editor);
  const moved = (await source(owner)).layers.find((layer) => layer.id === original.id);
  assert.equal(moved.object.originalRaster.matrix[4], original.object.originalRaster.matrix[4] + 10);
  assert.equal(moved.object.originalRaster.pixels, original.object.originalRaster.pixels);
  await owner.locator('#undo').click();
  await settled(owner, editor);
  assert.deepEqual(
    (await source(owner)).layers.find((layer) => layer.id === original.id),
    original,
  );
  await sameSource(owner, editor);
}
