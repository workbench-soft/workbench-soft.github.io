import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { ReplayDocument } from '../src/shared/machine-replay-document.ts';
import { traceShot } from './kinetic-trace-support.ts';
import { traceCamera } from './kinetic-trace-camera.ts';

export async function tracePlayback(page: Page, replay: ReplayDocument) {
  const timeline = page.locator('#replay-timeline');
  assert.equal(await timeline.getAttribute('max'), String(replay.checkpoint.tick));
  assert.equal(await page.locator('#replay-clock').getAttribute('aria-live'), 'off');
  assert.equal(await page.locator('#replay-part-state').getAttribute('aria-live'), 'off');
  const ball = replay.blueprint.design.parts.findIndex((part) => part.kind === 'ball');
  assert.ok(ball >= 0);
  await page.locator('#replay-part').selectOption(String(ball));
  await timeline.press('Home');
  assert.equal(await timeline.inputValue(), '0');
  const initial = await page.locator('#replay-part-state').textContent();
  await timeline.press('ArrowRight');
  assert.equal(await timeline.inputValue(), '1', 'Native range arrow advances one fixed tick');
  await timeline.press('End');
  assert.equal(await timeline.inputValue(), String(replay.checkpoint.tick));
  assert.notEqual(await page.locator('#replay-part-state').textContent(), initial, 'The captured ball moves in replay');
  assert.match((await timeline.getAttribute('aria-valuetext')) ?? '', /seconds of .* seconds/);
  await page.getByRole('button', { name: '−4 ticks, previous preview sample', exact: true }).click();
  assert.equal(await timeline.inputValue(), String(Math.max(0, replay.checkpoint.tick - 4)));
  await page.getByRole('button', { name: '+4 ticks, next preview sample', exact: true }).press('Enter');
  assert.equal(await timeline.inputValue(), String(replay.checkpoint.tick));
  await page.locator('#replay-speed').selectOption('0.5');
  await page.locator('#replay-play').press('Space');
  await page.locator('#replay-play[aria-pressed="true"]').waitFor();
  await page.waitForTimeout(400);
  await page.locator('#replay-play').press('Space');
  await page.locator('#replay-play[aria-pressed="false"]').waitFor();
  assert.ok(Number(await timeline.inputValue()) > 0 && Number(await timeline.inputValue()) < replay.checkpoint.tick);
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  assert.equal(await timeline.inputValue(), '0');
  await traceCamera(page);
  assert.equal(await timeline.inputValue(), '0', 'Preview camera shortcuts do not change its clock');
  await page.locator('#replay-name').fill('Keyboard replay');
  await page.locator('#replay-name').press('Home');
  await page.keyboard.type('Native ');
  assert.equal(await page.locator('#replay-name').inputValue(), 'Native Keyboard replay');
  assert.equal(await timeline.inputValue(), '0', 'Native text keys do not leak into the replay timeline');
  for (const key of ['Tab', 'Shift+Tab'])
    for (let step = 0; step < 24; step++) {
      await page.keyboard.press(key);
      const focus = await page.locator('#replay-dialog').evaluate((node) => ({
        inside: node.contains(document.activeElement),
        active: document.activeElement?.outerHTML.slice(0, 500),
        modal: node.matches(':modal'),
        pageFocused: document.hasFocus(),
      }));
      assert.ok(focus.inside, key + ' step ' + step + ' retains replay focus: ' + JSON.stringify(focus));
    }
  await timeline.press('End');
  await traceShot(page, 'captured-playback-end');
}
