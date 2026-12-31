import assert from 'node:assert/strict';

export async function tapUndo(page, offset) {
  const undo = page.locator('#undo');
  await undo.evaluate((node) => node.scrollIntoView({ block: 'nearest', inline: 'nearest' }));
  const button = await undo.boundingBox();
  await page.mouse.move(button.x + button.width / 2, button.y + button.height / 2);
  await page.mouse.down();
  await page.mouse.up();
  const tap = await page.evaluate(() => window.paintTouchTrace);
  console.log('iPhone Undo events:', JSON.stringify(tap.slice(offset)));
  assert.ok(
    tap.slice(offset).some((e) => e.type === 'pointerdown' && e.trusted && e.pointer === 'touch'),
    'Undo starts a new finger contact',
  );
}
