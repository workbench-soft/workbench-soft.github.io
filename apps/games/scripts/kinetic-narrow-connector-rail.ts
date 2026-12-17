import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { visibleControl } from './kinetic-panel-smoke-support.ts';

export async function narrowConnectorRail(page: Page) {
  const rail = await page.locator('.panel-controls').boundingBox();
  assert.ok(rail);
  const boxes = [];
  for (const id of ['toggle-library', 'history-undo', 'history-redo', 'toggle-inspector', 'quick-connect']) {
    const control = page.locator('#' + id);
    const box = await control.boundingBox();
    assert.ok(box && box.width >= 44 && box.height >= 44, id + ' retains its touch target');
    boxes.push({ id, ...box });
  }
  const top = Math.min(...boxes.map((box) => box.y));
  const bottom = Math.max(...boxes.map((box) => box.y + box.height));
  const diagnostic = JSON.stringify({ rail, boxes });
  assert.ok(bottom - top <= 46, 'The connector and primary actions fit one row: ' + diagnostic);
  for (let i = 1; i < boxes.length; i++) {
    assert.ok(boxes[i].x - boxes[i - 1].x - boxes[i - 1].width >= 7.99, 'Primary control gap: ' + diagnostic);
  }
  await visibleControl(page, page.locator('#quick-connect'));
  const dock = page.locator('#context-part-tools-dock:not(:empty)');
  if (await dock.count()) {
    const bounds = await dock.boundingBox();
    assert.ok(bounds && bounds.y >= bottom + 7.99, 'The contextual dock stays below the primary row');
  } else {
    assert.ok(rail.height <= 54, 'No empty slot adds an extra row: ' + diagnostic);
  }
  for (const id of ['quick-placement', 'context-part-tools-dock']) {
    const empty = page.locator('#' + id + ':empty');
    if (await empty.count()) assert.equal(await empty.boundingBox(), null, id + ' reserves no empty flex slot');
  }
}
