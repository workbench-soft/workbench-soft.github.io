import { selectPart } from './kinetic-panel-smoke-support.ts';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import {
  clearWorkshop,
  connected,
  link,
  place,
  pressure,
  switchTo,
  until,
  waitForPhase,
  watchPositions,
} from './kinetic-smoke-helpers.ts';
import { pneumaticScreenshots } from './kinetic-smoke-screenshots.ts';
export { clearWorkshop, connected, link, place } from './kinetic-smoke-helpers.ts';

export async function pneumaticSmoke(a: Page, b: Page, checkAccelerated3D = true) {
  const originals = [a.url(), b.url()];
  const { positions, stop } = watchPositions(b);
  try {
    await a.getByRole('button', { name: 'New private workshop' }).click();
    await a.waitForURL((url) => url.searchParams.get('room')?.startsWith('p-') === true);
    await connected(a);
    a.once('dialog', (dialog) => void dialog.accept());
    await a.locator('#level').selectOption('-1');
    await a.waitForFunction(() => (document.getElementById('level') as HTMLSelectElement).value === '-1');
    await clearWorkshop(a);
    const supply = await place(a, 'airCompressor', 'Air compressor', 120, 220);
    assert.match((await a.locator('#part-properties').textContent()) ?? '', /120 kPa/);
    const valve = await place(a, 'airValve', 'Venting air valve', 280, 220);
    const piston = await place(a, 'pneumaticPiston', 'Pneumatic piston', 440, 220);
    assert.match((await a.locator('#part-properties').textContent()) ?? '', /150 px travel/);
    const source = await place(a, 'manualSwitch', 'Manual switch', 120, 80);
    await link(a, supply, valve);
    await link(a, valve, piston);
    await link(a, source, valve);
    assert.match((await a.locator('#hose-count').textContent()) ?? '', /^2 \/ /);
    await a.getByRole('button', { name: 'Manage invitations' }).click();
    await a.getByLabel('Invitation permission').selectOption('viewer');
    await a.getByRole('button', { name: 'Create invitation' }).click();
    await a.getByLabel('Invitation link').waitFor();
    await b.goto(await a.getByLabel('Invitation link').inputValue());
    await connected(b);
    await selectPart(b, source);
    for (const id of ['part-setting', 'play', 'pause', 'reset', 'connect-selected', 'delete'])
      assert.equal(await b.locator('#' + id).isDisabled(), true, 'Viewer cannot use ' + id);
    if (checkAccelerated3D) {
      for (const page of [a, b]) {
        if ((await page.locator('#orbit').getAttribute('aria-pressed')) !== 'true') {
          await page.locator('#orbit').click();
        }
        await page.locator('canvas.kinetic-3d').waitFor({ state: 'visible' });
        await page.locator('#orbit').click();
        assert.equal(await page.locator('#orbit').getAttribute('aria-pressed'), 'false');
      }
    }
    await selectPart(a, source);
    await selectPart(b, piston);
    await a.locator('#play').click();
    await Promise.all([waitForPhase(a, 'RUNNING'), waitForPhase(b, 'RUNNING')]);
    await pressure(b, 0);
    await switchTo(a, true);
    await pressure(b, 120);
    await until(() => (positions.get(piston) ?? 0) > 585, 'The powered piston extends through authoritative frames');
    await a.locator('#pause').click();
    await Promise.all([waitForPhase(a, 'PAUSED'), waitForPhase(b, 'PAUSED')]);
    await pneumaticScreenshots(a, b, piston);
    positions.clear();
    await b.reload();
    await connected(b);
    await waitForPhase(b, 'PAUSED');
    await selectPart(b, piston);
    await pressure(b, 120);
    await until(() => (positions.get(piston) ?? 0) > 585, 'Fresh viewer state restores the extended piston');
    await a.reload();
    await connected(a);
    await waitForPhase(a, 'PAUSED');
    await selectPart(a, source);
    assert.equal(await a.locator('#part-setting').inputValue(), '1');
    assert.match((await a.locator('#hose-count').textContent()) ?? '', /^2 \/ /);
    await a.locator('#play').click();
    await Promise.all([waitForPhase(a, 'RUNNING'), waitForPhase(b, 'RUNNING')]);
    await pressure(b, 120);
    await switchTo(a, false);
    await pressure(b, 0);
    await until(() => (positions.get(piston) ?? Infinity) < 445, 'Venting lets the piston spring return');
    await a.locator('#reset').click();
    await Promise.all([waitForPhase(a, 'EDIT'), waitForPhase(b, 'EDIT')]);
    assert.equal(await a.locator('#part-setting').inputValue(), '0');
    await until(() => positions.get(piston) === 440, 'Reset restores the original piston position');
    assert.match((await b.locator('#hose-count').textContent()) ?? '', /^2 \/ /);
  } finally {
    stop();
    await Promise.all([a.goto(originals[0]), b.goto(originals[1])]);
    await Promise.all([connected(a), connected(b)]);
  }
}
