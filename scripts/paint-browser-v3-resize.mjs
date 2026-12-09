import assert from 'node:assert/strict';
import { digest } from './paint-browser-collaboration-utils.mjs';
import { waitRoomPixels } from './paint-browser-authenticated-ui.mjs';
import { replaceV3Generation, waitV3Generation } from './paint-browser-v3-service-actions.mjs';

const reconnect = (page) => page.getByRole('button', { name: 'Reconnect', exact: true }).click();
const dimensions = (page) => page.locator('#image').evaluate(({ width, height }) => [width, height]);

export async function verifyV3Resize(editor, owner, originalPixels) {
  await reconnect(owner);
  await waitV3Generation(owner, 3);
  const before = await waitV3Generation(editor, 3);
  const original = await dimensions(editor);
  await editor.locator('#upscale').click();
  const upscale = editor.locator('#upscaleDialog');
  await upscale.locator('#upscaleModel').selectOption('general');
  await upscale.locator('#upscaleFactor').selectOption('2');
  await upscale.locator('#upscaleStart').click();
  await upscale.locator('#upscaleUse').waitFor();
  editor.once('dialog', (confirmation) => confirmation.accept());
  await upscale.locator('#upscaleUse').click();
  await upscale.waitFor({ state: 'hidden' });
  const resized = await waitV3Generation(editor, 4);
  assert.equal(resized.revision, before.revision + 1);
  assert.equal(resized.layers.length, 1);
  assert.notDeepEqual(resized.layers, before.layers);
  assert.deepEqual(resized.entries, [], 'The resized raster does not apply the retained corrections again');
  const enlarged = original.map((dimension) => dimension * 2);
  assert.deepEqual(await dimensions(editor), enlarged);
  const rendered = await digest(editor);
  await reconnect(owner);
  await waitV3Generation(owner, 4);
  await waitRoomPixels(owner, rendered);
  assert.deepEqual(await dimensions(owner), enlarged);

  await replaceV3Generation(owner, 'Restore this version', 'Replace shared artwork');
  const restored = await waitV3Generation(owner, 5);
  assert.deepEqual(restored.layers, before.layers);
  assert.deepEqual(restored.entries, before.entries);
  assert.deepEqual(await dimensions(owner), original);
  await waitRoomPixels(owner, originalPixels);
}
