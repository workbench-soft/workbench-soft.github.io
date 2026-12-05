import assert from 'node:assert/strict';
import { drag } from './paint-browser-move.mjs';
import { applyEncoded, digest, exchange, exportEncoded } from './paint-browser-collaboration-utils.mjs';

export async function verifySharedLifecycle(first, second, localPixels, blankPixels) {
  const sharedPixels = await digest(first);
  await first.evaluate(() => window.paintCollaboration.conflict());
  await exchange(first, second);
  for (const page of [first, second]) {
    assert.equal(await page.evaluate(() => window.paintCollaboration.snapshot().status), 'blocked');
    assert.equal(await page.evaluate(() => window.paintCollaboration.status().error), 'conflict');
  }
  await first.evaluate(() => window.paintCollaboration.invoke('tool-palette', 'commands.activate', ['brush', false]));
  await drag(first, { x: 600, y: 300 }, { x: 700, y: 300 });
  assert.equal(await digest(first), sharedPixels, 'Unsupported peer metadata pauses editing without losing pixels');

  if (process.env.PAINT_BROWSER_DIST === '1') {
    const status = first.locator('.shared-project');
    await status.locator('summary').click();
    await status.getByRole('button', { name: 'Leave shared project', exact: true }).click();
    assert.equal(await status.locator('#shared-leave-warning').isVisible(), true);
    assert.equal(await digest(first), sharedPixels, 'Leave confirmation preserves unconfirmed shared artwork');
    await status.getByRole('button', { name: 'Keep editing', exact: true }).click();
    await status.getByRole('button', { name: 'Leave shared project', exact: true }).click();
    await status.getByRole('button', { name: 'Leave anyway', exact: true }).click();
  } else await first.evaluate(() => window.paintCollaboration.detach());
  assert.equal(await digest(first), localPixels, 'Leaving restores exact suspended local artwork');
  assert.equal(await first.locator('#undo').isEnabled(), true, 'Leaving restores local undo history');
  await first.locator('#undo').click();
  assert.equal(await digest(first), blankPixels, 'Local undo restores the pre-sharing blank canvas');
  await first.locator('#redo').click();
  assert.equal(await digest(first), localPixels, 'Local redo restores the pre-sharing stroke');
  await applyEncoded(first, await exportEncoded(second));
  assert.equal(await digest(first), localPixels, 'Detached shared listeners cannot overwrite local artwork');
  if (process.env.PAINT_BROWSER_DIST === '1') assert.equal(await first.locator('.shared-project').count(), 0);

  assert.equal(await first.evaluate(() => window.paintCollaboration.attach()), true);
  assert.equal(await digest(first), sharedPixels, 'Explicit reattachment accepts the new coherent metadata snapshot');
  assert.equal(
    await first.locator('#undo').isDisabled(),
    true,
    'A fresh attachment does not claim previous shared undo',
  );
  const encoded = await exportEncoded(first);
  await first.evaluate(() => window.paintCollaboration.detach());
  await second.evaluate(() => window.paintCollaboration.detach());
  assert.equal(await digest(second), blankPixels, 'The other independent editor restores its own local document');
  return { encoded, sharedPixels };
}
