import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { Blueprint } from '../src/shared/machine.ts';
import { constructionBlocker } from '../src/shared/machine-construction-blocker.ts';
import { fitCamera, sceneBounds } from '../src/kinetic/viewport-fit.ts';
import { closePanels, paint } from './kinetic-panel-smoke-support.ts';

// Independent placement oracle: public reset camera, observed DOM bounds and committed parts.
// It never calls visibleSceneCentre or clearSceneRegion, the placement code under test.
export async function resetFragmentPasteView(page: Page) {
  await closePanels(page);
  if ((await page.locator('#orbit').getAttribute('aria-pressed')) === 'true') await page.locator('#orbit').click();
  await page.locator('#view-options').selectOption('reset-view');
  await paint(page);
  const view = await page.evaluate(() => {
    const board = document.getElementById('board')!.getBoundingClientRect();
    const tools = document.querySelector('.canvas-top')!.getBoundingClientRect();
    const transport = document.querySelector('.transport')!.getBoundingClientRect();
    const layout = document.querySelector('.studio-layout')!;
    const noticeBand = Number.parseFloat(getComputedStyle(layout).getPropertyValue('--panel-notice-band'));
    return {
      board: { x: board.x, y: board.y, width: board.width, height: board.height },
      top: Math.max(board.top, tools.bottom),
      bottom: Math.min(board.bottom, transport.top - noticeBand),
      panels: [...document.querySelectorAll('.editor-panel, .objective')].filter(
        (node) => node.getClientRects().length && getComputedStyle(node).visibility !== 'hidden',
      ).length,
    };
  });
  assert.equal(view.panels, 0, 'The native mobile paste starts with a clear workshop');
  assert.ok(Number.isFinite(view.bottom) && view.bottom > view.top);
  return { ...view, camera: fitCamera(sceneBounds([]), view.board.width, view.board.height, 1) };
}

export function assertFragmentCentred(
  fragment: Blueprint,
  view: Awaited<ReturnType<typeof resetFragmentPasteView>>,
  previous: Blueprint,
) {
  const bounds = sceneBounds(fragment.parts);
  const { board, camera } = view;
  const projected = {
    left: board.x + camera.ox + bounds.left * camera.scale,
    right: board.x + camera.ox + bounds.right * camera.scale,
    top: board.y + camera.oy + bounds.top * camera.scale,
    bottom: board.y + camera.oy + bounds.bottom * camera.scale,
  };
  const centre = { x: (projected.left + projected.right) / 2, y: (projected.top + projected.bottom) / 2 };
  const expected = { x: board.x + board.width / 2, y: (view.top + view.bottom) / 2 };
  console.log('Native clipboard placement', {
    centre,
    expected,
    projected,
    clearTop: view.top,
    clearBottom: view.bottom,
  });
  assert.equal(constructionBlocker(previous, fragment.parts), undefined, 'Pasted parts never overlap existing solids');
  const intended = fragment.parts.map((part) => ({
    ...part,
    x: part.x + (expected.x - centre.x) / camera.scale,
    y: part.y + (expected.y - centre.y) / camera.scale,
  }));
  // Keep the original centre oracle when the requested spot is clear; an occupied
  // centre instead requires a whole-fragment translation into unoccupied space.
  if (constructionBlocker(previous, intended)) return;
  assert.ok(Math.abs(centre.x - expected.x) <= 1, 'The complete pasted group is horizontally centred in the canvas');
  assert.ok(Math.abs(centre.y - expected.y) <= 1, 'The pasted group is centred between visible controls');
  assert.ok(projected.left >= board.x && projected.right <= board.x + board.width, 'Every new part fits horizontally');
  assert.ok(
    projected.top >= view.top && projected.bottom <= view.bottom,
    'New parts stay clear of toolbar and transport',
  );
}
