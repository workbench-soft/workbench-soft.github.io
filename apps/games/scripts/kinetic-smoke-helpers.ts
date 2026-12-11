import { openPanel, selectPart } from './kinetic-panel-smoke-support.ts';
import assert from 'node:assert/strict';
import type { Page, WebSocket } from 'playwright';
import { CONNECTED_TEXT } from './kinetic-connected-text.ts';

export const connected = (page: Page) =>
  page.waitForFunction((names) => names.includes(document.getElementById('status')?.textContent ?? ''), CONNECTED_TEXT);
export const waitForPhase = (page: Page, phase: 'RUNNING' | 'PAUSED' | 'EDIT') =>
  page.waitForFunction((expected) => document.getElementById('mode')?.textContent === expected, phase);
export const pressure = (page: Page, value: number) =>
  page.waitForFunction(
    (text) => (' ' + document.getElementById('signal-state')?.textContent).includes(' ' + text),
    value + ' kPa',
  );
export async function until(check: () => boolean, message: string) {
  const end = Date.now() + 15000;
  while (!check() && Date.now() < end) await new Promise((resolve) => setTimeout(resolve, 50));
  assert.ok(check(), message);
}
export async function clearWorkshop(page: Page) {
  await page.locator('#objective').waitFor({ state: 'detached' });
  const ids = await page
    .locator('#part-picker option')
    .evaluateAll((options) => options.map((option) => (option as HTMLOptionElement).value).filter(Boolean));
  for (const id of ids) {
    await selectPart(page, id);
    await page.locator('#delete').click();
    await page.waitForFunction(
      (deleted) =>
        !Array.from((document.getElementById('part-picker') as HTMLSelectElement).options).some(
          (option) => option.value === deleted,
        ),
      id,
    );
  }
}
export async function place(page: Page, kind: string, name: string, x: number, y: number) {
  await openPanel(page, 'library');
  await page.locator('[data-kind="' + kind + '"]').click();
  await openPanel(page, 'inspector');
  await page.locator('#place-center').click();
  const option = page.locator('#part-picker option').filter({ hasText: name });
  await option.waitFor({ state: 'attached' });
  const id = await option.getAttribute('value');
  assert.ok(id);
  await selectPart(page, id);
  const precise = page.locator('#precise-panel details');
  if ((await precise.getAttribute('open')) === null) await precise.locator('summary').click();
  await page.locator('#precise-x').fill(String(x));
  await page.locator('#precise-y').fill(String(y));
  await page.locator('#apply-pose').click();
  await page.waitForFunction(
    (expected) =>
      Number(document.getElementById('pos-x')?.textContent) === expected.x &&
      Number(document.getElementById('pos-y')?.textContent) === expected.y,
    { x, y },
  );
  return id;
}
export async function link(page: Page, from: string, to: string) {
  const count = (await page.locator('#hose-count, #wire-count').allTextContents()).reduce(
    (sum, text) => sum + Number.parseInt(text),
    0,
  );
  await selectPart(page, from);
  await page.locator('#connect-selected').click();
  await selectPart(page, to);
  await page.locator('#connect-selected').click();
  await page.locator('#connection-status').waitFor({ state: 'hidden' });
  await page.waitForFunction(
    (expected) =>
      Array.from(document.querySelectorAll('#hose-count, #wire-count')).reduce(
        (sum, element) => sum + Number.parseInt(element.textContent ?? '0'),
        0,
      ) === expected,
    count + 1,
  );
}
export async function switchTo(page: Page, on: boolean) {
  await openPanel(page, 'inspector');
  await page.getByLabel('Live switch state', { exact: true }).selectOption(on ? '1' : '0');
  await page.getByRole('button', { name: 'Set switch', exact: true }).click();
}

export function watchPositions(page: Page) {
  const positions = new Map<string, number>();
  const observe = (socket: WebSocket) =>
    socket.on('framereceived', ({ payload }) => {
      const message = JSON.parse(String(payload)) as {
        t: string;
        live?: ([string, number, number, number] | { id: string; x: number })[];
      };
      if (message.t === 'frame' || message.t === 'state')
        for (const pose of message.live ?? [])
          positions.set(Array.isArray(pose) ? pose[0] : pose.id, Array.isArray(pose) ? pose[1] : pose.x);
    });
  page.on('websocket', observe);
  return { positions, stop: () => page.off('websocket', observe) };
}
