import assert from 'node:assert/strict';
import { reach, type Reader } from '../apps/games/scripts/kinetic-screen-reader-driver.ts';
import { changed, digest } from './paint-browser-canvas-digest.mjs';

type Page = Parameters<typeof reach>[0];

export async function verifyReaderJourney(page: Page, reader: Reader, captureSpeech: boolean) {
  const missing: string[] = [];
  const hear = async (step: string, expected: RegExp) => {
    if (!captureSpeech) return;
    let heard = await reader.said();
    for (let attempt = 0; attempt < 3 && !expected.test(heard); attempt++) {
      await reader.press('Shift', 3000);
      heard += ' | ' + (await reader.said());
    }
    console.log(step, heard);
    if (!expected.test(heard)) missing.push(step);
  };
  const focus = async (selector: string, name: RegExp) => {
    await reach(page, reader, selector);
    await hear(selector, name);
  };
  const status = page.locator('#keyTargetStatus');
  await focus('#layerList .layer-select', /select background/i);
  await reader.press('Enter');
  await focus('[data-tool="brush"]', /\bbrush\b/i);
  await reader.press('Enter');
  const blank = await digest(page);

  await focus('#stage', /image editing area/i);
  await reader.press('Enter');
  assert.match(await status.innerText(), /\bTarget\./);
  await hear('Canvas target', /\btarget\b/i);
  await reader.press('Enter');
  assert.match(await status.innerText(), /^Drag started/);
  await hear('Start drawing', /drag started/i);
  await reader.press('ArrowRight');
  await reader.press('ArrowDown');
  await reader.press('Enter');
  const drawing = await changed(page, blank, 'The keyboard makes a drawing');
  assert.match(await status.innerText(), /^Drag finished/);
  await hear('Finish drawing', /drag finished/i);

  await focus('#undo', /\bundo\b/i);
  await reader.press('Enter');
  assert.equal(await changed(page, drawing, 'Undo changes the drawing'), blank);
  await hear('Undo result', /\bundone\b/i);

  await focus('#save', /\bexport\b/i);
  await reader.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Export image' });
  await dialog.waitFor();
  await hear('Export dialog', /export image/i);
  await focus('#exportCancel', /\bcancel\b/i);
  await reader.press('Enter');
  await dialog.waitFor({ state: 'hidden' });
  await page.waitForFunction(() => document.activeElement?.id === 'save', null, { timeout: 5000 });
  assert.deepEqual(missing, [], 'The reader says each control and result');
}
