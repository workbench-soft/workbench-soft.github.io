import assert from 'node:assert/strict';

export async function verifyLayerDrag(page, list) {
  const order = () => list.locator('.layer-row').evaluateAll((rows) => rows.map((row) => row.dataset.layerId));
  const initial = await order();
  assert.ok(initial.length >= 2);
  const source = list.locator('[data-layer-id="' + initial[0] + '"]');
  const target = list.locator('[data-layer-id="' + initial[1] + '"]');
  const feedback = list.locator('[data-drop="true"]');
  const start = () =>
    source.evaluate((row) => {
      window.paintLayerDragTransfer = new DataTransfer();
      row.dispatchEvent(
        new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: window.paintLayerDragTransfer }),
      );
    });
  const over = (row) =>
    row.evaluate((node) =>
      node.dispatchEvent(
        new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: window.paintLayerDragTransfer }),
      ),
    );
  const end = () => source.dispatchEvent('dragend', { bubbles: true });
  await start();
  assert.equal(await over(target), false, 'valid target accepts the drag');
  assert.equal(await target.getAttribute('data-drop'), 'true');
  await target.evaluate((row) => {
    const child = row.querySelector('.layer-select');
    child.dispatchEvent(new DragEvent('dragleave', { bubbles: true, relatedTarget: row.lastElementChild }));
  });
  assert.equal(await target.getAttribute('data-drop'), 'true', 'movement within a row retains feedback');
  await end();
  assert.equal(await feedback.count(), 0, 'cancelled drag clears the actual target');
  assert.deepEqual(await order(), initial, 'cancellation cannot reorder layers');
  assert.equal(await over(target), true, 'external drag does not activate a layer target');
  assert.equal(await feedback.count(), 0);
  await start();
  await over(target);
  await over(source);
  assert.equal(await feedback.count(), 0, 'returning to the source clears previous feedback');
  await over(target);
  await target.evaluate((row) =>
    row.dispatchEvent(
      new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: window.paintLayerDragTransfer }),
    ),
  );
  await end();
  assert.equal(await feedback.count(), 0);
  assert.deepEqual(await order(), [initial[1], initial[0], ...initial.slice(2)]);
  await page.locator('#undo').click();
  assert.deepEqual(await order(), initial, 'layer order is restored by Undo');
  console.log('React layer drag target feedback clears on cancellation and preserves successful reorder with Undo');
}
