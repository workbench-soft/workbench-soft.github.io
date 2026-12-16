import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { decodeView, VIEW_KEY } from '../src/kinetic/view-preferences.ts';
import type { Part } from '../src/shared/machine.ts';
import { groupPoint } from './kinetic-group-support.ts';
import { resetMobileView } from './kinetic-mobile-ux-pointer.ts';
import { CAMPAIGN_SERIES } from '../src/shared/machine-campaign-series.ts';
import { getLevel } from '../src/shared/machine-levels.ts';
import { dispatchTouch, withCameraTouch } from './kinetic-camera-support.ts';

type Point = { x: number; y: number };
export async function boardTarget(page: Page, point: Point) {
  assert.equal(await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.id, point), 'board');
}

/** Panel and notice changes may resize the canvas between touch gestures. */
export async function firstCampaignPlacementPoints(page: Page, point: Point) {
  await resetMobileView(page);
  const to = await groupPoint(page, point);
  const from = { x: to.x + 24, y: to.y + 22 };
  await boardTarget(page, from);
  await boardTarget(page, to);
  return { from, to };
}

export async function firstCampaignMovePoints(page: Page, part: Part, offset = { x: 32, y: 28 }) {
  await resetMobileView(page);
  const from = await groupPoint(page, part);
  const to = { x: from.x + offset.x, y: from.y + offset.y };
  await boardTarget(page, from);
  await boardTarget(page, to);
  return { from, to };
}

export async function touchDrag(
  page: Page,
  from: Point,
  to: Point,
  cancel = false,
  beforeRelease?: () => Promise<void>,
) {
  await withCameraTouch(page, async (session) => {
    await dispatchTouch(session, 'touchStart', [{ ...from, id: 1 }]);
    await dispatchTouch(session, 'touchMove', [{ ...to, id: 1 }]);
    await beforeRelease?.();
    await dispatchTouch(session, cancel ? 'touchCancel' : 'touchEnd');
  });
}

export function firstCampaignFixture() {
  const series = CAMPAIGN_SERIES[0],
    first = series?.missions[0];
  assert.ok(series && first);
  const level = getLevel(first.id);
  assert.ok(level && level.inventory && level.parts[0] && level.goals[0]);
  const kind = Object.entries(level.inventory).find(([, count]) => count > 0)?.[0];
  assert.ok(kind);
  return { first, series, level, kind };
}

export async function launchFirstCampaign(page: Page, origin: string) {
  const { series, first } = firstCampaignFixture();
  await page.goto(origin + '/games/kinetic/?lang=en');
  await page.locator('[data-menu-mode="campaigns"]').tap();
  await page.locator('[data-campaign-series="' + series.id + '"]').tap();
  const launchStarted = performance.now();
  await page.locator('[data-campaign-path-next="' + first.id + '"]').tap();
  return launchStarted;
}

const pair = (left: number, right: number, y: number) => [
  { id: 1, x: left, y },
  { id: 2, x: right, y },
];

// Pan and zoom together on the 390×844 local campaign board.
export async function pinchCampaignView(page: Page) {
  await withCameraTouch(page, async (session) => {
    await dispatchTouch(session, 'touchStart', pair(140, 210, 360));
    await dispatchTouch(session, 'touchMove', pair(130, 270, 390));
    await dispatchTouch(session, 'touchEnd');
  });
}

export async function savedCamera(page: Page, runId?: string) {
  await page.waitForFunction(
    ({ key, id }) => {
      const raw = localStorage.getItem(key);
      return raw && JSON.parse(raw).runId === id;
    },
    { key: VIEW_KEY, id: runId },
  );
  const view = decodeView(await page.evaluate((key) => localStorage.getItem(key), VIEW_KEY));
  assert.ok(view);
  return { x: view.x, y: view.y, scale: view.scale };
}
