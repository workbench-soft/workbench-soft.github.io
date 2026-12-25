import assert from 'node:assert/strict';
import { tapOrClick } from './paint-browser-engine-steps.mjs';
import {
  expectTemporaryArtwork,
  expectTemporaryTool,
  temporaryPoint,
} from './paint-browser-temporary-tools-fixture.mjs';

export async function verifyCloneAnchor(page, original) {
  const clone = page.locator('[data-tool="clone"]');
  const sample = page.locator('#sample');
  const anchor = page.locator('#cloneAnchor');
  await clone.click();
  await page.locator('#stage').focus();
  await page.keyboard.down('Alt');
  await expectTemporaryTool(page, 'clone');
  await page.waitForFunction(() => document.querySelector('[data-tool="clone"]').dataset.sampling === 'true');
  const source = await temporaryPoint(page);
  await page.mouse.click(source.x, source.y);
  await page.keyboard.up('Alt');
  await anchor.waitFor({ state: 'visible' });
  const first = await anchor.evaluate((node) => node.style.left);
  await expectTemporaryTool(page, 'clone');
  await expectTemporaryArtwork(page, original, 'Alt-click sets the anchor without editing pixels or history');

  assert.equal(await sample.textContent(), 'Set anchor');
  await sample.click();
  assert.equal(await sample.getAttribute('aria-pressed'), 'true');
  const next = await temporaryPoint(page, 420, 200);
  await tapOrClick(page, next.x, next.y);
  await page.waitForFunction(() => document.getElementById('sample').getAttribute('aria-pressed') === 'false');
  assert.notEqual(await anchor.evaluate((node) => node.style.left), first, 'Touch replaces the clone anchor');
  await expectTemporaryArtwork(page, original, 'Touch anchor placement does not edit artwork');
  const help = page.locator('#shortcutHelpPanel');
  await page.locator('#shortcutHelpButton').click();
  await help.getByText('Set clone anchor (Clone stamp)', { exact: true }).waitFor();
  await page.keyboard.press('Escape');
  await help.waitFor({ state: 'hidden' });

  await page.locator('[data-tool="brush"]').click();
  await page.mouse.click(source.x, source.y);
  const painted = await page.locator('#image').evaluate((canvas) => canvas.toDataURL());
  assert.notEqual(painted, original, 'Brush creates a distinct clone source');
  await clone.click();
  await page.locator('#stage').focus();
  await page.keyboard.down('Alt');
  await page.mouse.click(source.x, source.y);
  await page.keyboard.up('Alt');
  assert.equal(await page.locator('#image').evaluate((canvas) => canvas.toDataURL()), painted);
  await page.mouse.click(next.x, next.y);
  assert.notEqual(
    await page.locator('#image').evaluate((canvas) => canvas.toDataURL()),
    painted,
    'Clone paints normally after Alt release',
  );
  await page.locator('#undo').click();
  assert.equal(await page.locator('#image').evaluate((canvas) => canvas.toDataURL()), painted);
  await page.locator('#undo').click();
  await expectTemporaryArtwork(page, original, 'Clone stroke and brush stroke undo independently');
  await page.locator('[data-tool="brush"]').click();
  await page.locator('#stage').focus();
}
