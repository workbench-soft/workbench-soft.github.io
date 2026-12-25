import assert from 'node:assert/strict';
import { drag, pixel } from './paint-browser-move.mjs';
import { select, settled, snapshot, source, sameSource } from './paint-browser-versioned-utils.mjs';
import { verifyCancelledInpaintLoad } from './paint-browser-versioned-inpaint-cancel.mjs';
import { verifyTiltShiftRefusal } from './paint-browser-tilt-shift-refusals.mjs';

export async function verifyVersionedMaskedResult(owner, editor) {
  await select(owner, 'Pattern');
  await verifyTiltShiftRefusal(owner, 'Open a local project to use Tilt Shift.');
  const before = await source(owner),
    outside = await pixel(owner, 2, 50);
  await owner.locator('[data-tool="rectSelect"]').click();
  await drag(owner, { x: 12, y: 22 }, { x: 24, y: 34 });
  await owner.locator('#aiFillSelection').click();
  const dialog = owner.locator('#aiDialog');
  await dialog.waitFor();
  await dialog.locator('#aiMode').selectOption('local');
  const operationCount = (await snapshot(owner)).operations.length;
  const localBefore = await owner.locator('#image').evaluate((canvas) => canvas.toDataURL());
  const peerBefore = await source(editor);
  await verifyCancelledInpaintLoad(owner, dialog, before, operationCount);
  await dialog.locator('#aiPreview').waitFor();
  assert.equal(await owner.locator('#image').evaluate((canvas) => canvas.toDataURL()), localBefore);
  assert.deepEqual(await source(editor), peerBefore, 'Preview does not change the peer source');
  assert.equal((await snapshot(owner)).operations.length, operationCount, 'Preview publishes no operation');
  assert.equal((await snapshot(editor, 'confirmed')).operations.length, operationCount);
  await dialog.locator('#aiGenerate').click();
  await dialog.waitFor({ state: 'hidden' });
  await settled(owner, editor);
  const result = (await snapshot(owner)).operations.at(-1);
  assert.equal(result.kind, 'result');
  assert.match(result.mask, /^[a-f0-9]{64}$/);
  assert.ok(result.rect.w < 80 && result.rect.h < 60, 'Completed inpaint retains a cropped immutable result');
  assert.deepEqual(
    await pixel(owner, 2, 50),
    outside,
    'The actual projected result leaves pixels outside its ROI alone',
  );
  assert.notDeepEqual(await source(owner), before);
  await sameSource(owner, editor);
  await owner.locator('#undo').click();
  await settled(owner, editor);
  assert.deepEqual(await source(owner), before, 'Own result undo restores previous pixels and editable metadata');
}
