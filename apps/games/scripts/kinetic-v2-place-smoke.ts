import { openPanel, selectPart } from './kinetic-panel-smoke-support.ts';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { Part } from '../src/shared/machine.ts';
import { v2Saved } from './kinetic-v2-smoke-sync.ts';
import { v2Step } from './kinetic-v2-smoke-evidence.ts';

export async function placeV2Part(page: Page, peer: Page, part: Part) {
  v2Step('Place ' + part.id + ' (' + part.kind + ')');
  await v2Saved(page);
  await openPanel(page, 'inspector');
  await page.locator('#grid-snap').selectOption('0');
  const previous = await page.locator('#part-picker').inputValue();
  await openPanel(page, 'library');
  await page.locator('[data-kind="' + part.kind + '"]').click();
  await openPanel(page, 'inspector');
  await page.locator('#place-center').click();
  await page.waitForFunction((old) => {
    const id = (document.getElementById('part-picker') as HTMLSelectElement)?.value;
    return !!id && id !== old;
  }, previous);
  const id = await page.locator('#part-picker').inputValue();
  assert.match(id, /^[a-f0-9-]{36}$/);
  await peer.locator('#part-picker option[value="' + id + '"]').waitFor({ state: 'attached' });
  await v2Saved(page);
  v2Step('Set pose for ' + part.id);
  const details = page.locator('#precise-panel details');
  if (!(await details.evaluate((node) => (node as HTMLDetailsElement).open))) await details.locator('summary').click();
  await page.locator('#precise-x').fill(String(part.x));
  await page.locator('#precise-y').fill(String(part.y));
  await page.locator('#precise-angle').fill(String((part.a * 180) / Math.PI));
  await page.locator('#apply-pose').click();
  await selectPart(peer, id);
  await peer.waitForFunction(
    ([x, y]) =>
      Math.abs(Number((document.getElementById('precise-x') as HTMLInputElement)?.value) - x) < 0.01 &&
      Math.abs(Number((document.getElementById('precise-y') as HTMLInputElement)?.value) - y) < 0.01,
    [part.x, part.y],
  );
  await v2Saved(page);
  if (part.delayTicks !== undefined || part.switchOn !== undefined) {
    const value = String(part.delayTicks ?? Number(part.switchOn));
    const field = page.locator('#part-setting');
    if ((await field.inputValue()) !== value) {
      v2Step('Set configuration for ' + part.id);
      if (part.switchOn !== undefined) await field.selectOption(value);
      else await field.fill(value);
      await page.locator('#part-settings-panel button[type="submit"]').click();
      await peer.waitForFunction(
        (expected) => (document.getElementById('part-setting') as HTMLInputElement)?.value === expected,
        value,
      );
      await v2Saved(page);
    }
  }
  return id;
}
