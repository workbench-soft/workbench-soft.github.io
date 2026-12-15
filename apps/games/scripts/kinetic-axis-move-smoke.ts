import assert from 'node:assert/strict';
import type { BrowserContext, Page } from 'playwright';
import { localReady, localSaved } from './kinetic-local-project-support.ts';
import { openPanel, paint, selectPart } from './kinetic-panel-smoke-support.ts';
import { localRunDraft } from './kinetic-run-storage-support.ts';

type Axis = 'x' | 'y' | 'z';
type Point = { x: number; y: number };
type PaintWindow = Window & { kineticAxisPaint?: Map<string, Point> };

// Observe the actual painted handle labels, not the application's hit-test geometry.
export async function observeAxisPaint(context: BrowserContext) {
  await context.addInitScript(() => {
    const handles = new Map<string, Point>();
    Object.defineProperty(window, 'kineticAxisPaint', { value: handles });
    const proto = CanvasRenderingContext2D.prototype;
    const { clearRect, fillText } = proto;
    proto.clearRect = function (x, y, width, height) {
      if (this.canvas.id === 'board') handles.clear();
      clearRect.call(this, x, y, width, height);
    };
    proto.fillText = function (label, x, y, maxWidth) {
      // The corner triad uses 12px; the selected part's move handles use 14px.
      if (this.canvas.id === 'board' && /^[XYZ]$/.test(label) && this.font.includes('14px'))
        handles.set(label, { x, y });
      if (maxWidth === undefined) fillText.call(this, label, x, y);
      else fillText.call(this, label, x, y, maxWidth);
    };
  });
}

async function dragAxis(page: Page, axis: Axis) {
  await page.locator('#spatial-view').selectOption(axis === 'z' ? 'top' : 'front');
  await paint(page);
  const label = axis.toUpperCase();
  await page.waitForFunction((name) => (window as PaintWindow).kineticAxisPaint?.has(name), label);
  const point = await page.evaluate((name) => {
    const board = document.getElementById('board')!;
    const bounds = board.getBoundingClientRect();
    const handle = (window as PaintWindow).kineticAxisPaint?.get(name);
    if (!handle) throw new Error('Missing painted axis handle: ' + name);
    const x = bounds.left + handle.x;
    const y = bounds.top + handle.y;
    return { x, y, hit: document.elementFromPoint(x, y) === board };
  }, label);
  assert.ok(point.hit, label + ' handle receives native mouse input');
  const before = await localRunDraft(page);
  const part = before.backup.design.parts[0]!;
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  await page.mouse.move(point.x + (axis === 'x' ? 32 : 0), point.y + (axis === 'y' ? -32 : axis === 'z' ? 32 : 0), {
    steps: 5,
  });
  await paint(page);
  assert.deepEqual(await localRunDraft(page), before, 'Held axis drag only previews the move');
  await page.mouse.up();
  await localSaved(page);
  const after = await localRunDraft(page);
  assert.equal(after.revision, before.revision + 1, 'Release commits exactly one revision');
  assert.equal(after.backup.design.parts.length, 1);
  const moved = after.backup.design.parts[0]!;
  assert.ok(Math.abs((moved[axis] ?? 0) - (part[axis] ?? 0)) >= 12, label + ' coordinate moves');
  assert.deepEqual({ ...moved, [axis]: part[axis] }, { ...part, [axis]: part[axis] }, 'Other pose fields stay fixed');
}

export async function spatialAxisSmoke(page: Page) {
  await page.locator('canvas.kinetic-3d').waitFor({ state: 'visible' });
  await page.locator('#spatial-view').selectOption('top');
  await openPanel(page, 'library');
  await page.locator('[data-kind="ball"]').click();
  await paint(page);
  const board = page.locator('#board');
  const box = await board.boundingBox();
  assert.ok(box);
  await board.click({ position: { x: box.width / 2, y: box.height / 2 } });
  await localSaved(page);
  const placed = await localRunDraft(page);
  assert.equal(placed.backup.design.parts.length, 1);
  await selectPart(page, placed.backup.design.parts[0]!.id);
  for (const axis of ['x', 'y', 'z'] as const) await dragAxis(page, axis);
  const saved = await localRunDraft(page);
  await page.reload();
  await localReady(page);
  await localSaved(page);
  assert.deepEqual(await localRunDraft(page), saved, 'All three native axis edits survive reload');
  console.log('KINETIC_AXIS_MOVE native XYZ handle drags, isolated coordinates and persistence passed');
}
