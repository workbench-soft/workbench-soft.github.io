import assert from 'node:assert/strict';
import { loadPhotographyAsset } from './paint-browser-auto-photography-fixtures.mjs';
import { createPointerInput, takePointers, watchPointers } from './paint-browser-pen-input.mjs';
import { verifyPenLiquify } from './paint-browser-pen-liquify.mjs';
import { openPortrait, runPortraits, sharp } from './paint-browser-portrait-run.mjs';
import { chooseRetouchTool, readRaster, setRetouchBrush } from './paint-browser-retouch-raster.mjs';
import { prepareSpotPortrait } from './paint-browser-spot-portrait-metrics.mjs';

const tools = ['smudge', 'spotHealing', 'healing', 'clone', 'smoothing', 'dodge', 'burn'];
const donor = { x: 196, y: 112 };
// A smile line on the face, with the corners a hand makes.
const path = [206, 204, 203, 200, 199, 198].map((x, i) => ({ x, y: 124 + i * 2 }));
const pressures = { light: [0.1], full: [1], changing: [0.15, 0.5, 0.9, 0.4] };

async function verifyTool(page, stroke, tool) {
  await chooseRetouchTool(page, tool);
  await setRetouchBrush(page, { size: 14, feather: 50, [tool === 'clone' ? 'opacity' : 'strength']: 60 });
  const undo = page.locator('#undo');
  if (tool === 'healing' || tool === 'clone') {
    await page.locator('#sample').click();
    await stroke('pen', [donor], [0.5]);
    await page.locator('#cloneAnchor').waitFor({ state: 'visible' });
  }
  const before = await readRaster(page);
  const same = async (raster, message) =>
    assert.ok((await readRaster(page)).data.equals(raster.data), `${tool}: ${message}`);
  assert.equal(await undo.isDisabled(), true, `${tool}: setting the source adds no history`);

  await stroke('mouse', path, [0.5]);
  const byMouse = await readRaster(page);
  assert.ok(!byMouse.data.equals(before.data), `${tool}: the mouse stroke changes the face`);
  await undo.click();
  await same(before, 'Undo after the mouse');

  const seen = {};
  for (const [name, forces] of Object.entries(pressures)) {
    await takePointers(page);
    await stroke('pen', path, forces);
    const { types, pressure } = await takePointers(page);
    assert.deepEqual(types, ['pen'], `${tool}: the page gets a pen`);
    seen[name] = Number(pressure.toFixed(2));
    await same(byMouse, `a ${name} pen stroke equals the mouse stroke`);
    await undo.click();
    await same(before, `Undo after a ${name} pen stroke`);
    assert.equal(await undo.isDisabled(), true, `${tool}: one pen stroke is one history entry`);
    await page.locator('#redo').click();
    await same(byMouse, `Redo after a ${name} pen stroke`);
    await undo.click();
  }
  assert.ok(seen.light < 0.2 && seen.full > 0.9, `${tool}: the page gets the pressure ${JSON.stringify(seen)}`);

  await stroke('pen', path, [0.7], { release: false });
  const { pointerId } = await takePointers(page);
  await page.locator('#image').evaluate((canvas, id) => {
    const lost = { pointerId: id, pointerType: 'pen', bubbles: true, cancelable: true };
    canvas.dispatchEvent(new PointerEvent('pointercancel', lost));
  }, pointerId);
  await same(before, 'a canceled pen stroke leaves every byte');
  assert.equal(await undo.isDisabled(), true, `${tool}: a canceled pen stroke adds no history`);
  await stroke('pen', [path.at(-1)], [0]);
  while (await undo.isEnabled()) await undo.click();
  await same(before, 'the face is ready for the next tool');
  return { tool, pressureSeen: seen };
}

async function verifyPen(browser, url, { source, name }) {
  const asset = await loadPhotographyAsset(source, process.env.PAINT_SPOT_ASSETS);
  const fixture = await prepareSpotPortrait(sharp, asset, donor);
  const { page, errors } = await openPortrait(browser, url, name, fixture, fixture.clean);
  try {
    await chooseRetouchTool(page, 'smudge');
    await page.locator('#status', { hasText: 'Retouch tools ready.' }).waitFor();
    await watchPointers(page);
    const stroke = await createPointerInput(page, page.locator('#stage'));
    const results = [];
    for (const tool of tools) results.push(await verifyTool(page, stroke, tool));
    results.push(await verifyPenLiquify(page));
    assert.deepEqual(errors, []);
    return { name, source, results };
  } finally {
    await page.close();
  }
}

await runPortraits([{ source: 'astronaut.png', name: 'collins' }], verifyPen, 'pen-metrics.json');
