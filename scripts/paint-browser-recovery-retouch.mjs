import assert from 'node:assert/strict';
import { bootstrapPaintPage } from './paint-browser-bootstrap.mjs';
import { openCombinedProject, saveCombinedProject } from './paint-browser-combined-project.mjs';
import { drag } from './paint-browser-move.mjs';
import { durableRecord } from './paint-browser-recovery-durable-record.mjs';
import { chooseRetouchTool, openRetouchRaster, readRaster, setRetouchBrush } from './paint-browser-retouch-raster.mjs';

const width = 120;
const height = 90;
const last = 6;
const tools = ['smudge', 'spotHealing', 'healing', 'smoothing', 'dodge', 'burn'];
const layerPng = (file) => JSON.parse(file.toString()).layers.map((layer) => layer.png);

// Textured skin tones, then translucent and empty rows, so rounding of alpha would show.
function texture(x, y) {
  if (y >= 80) return [0, 0, 0, 0];
  const noise = ((x * 7 + y * 13) % 11) * 4;
  return [150 + noise, 105 + noise, 80 + noise + (x > 60 ? 30 : 0), y >= 66 ? 128 : 255];
}

async function pickSource(page) {
  const box = await page.locator('#image').boundingBox();
  await page.locator('#sample').click();
  await page.mouse.click(box.x + (100 * box.width) / width, box.y + (15 * box.height) / height);
}

/** Each tool draws one stroke over the opaque and the translucent rows. */
async function drawStrokes(page) {
  const states = [await readRaster(page)];
  for (const [index, tool] of tools.entries()) {
    await chooseRetouchTool(page, tool);
    await setRetouchBrush(page, { size: 14, strength: 80, feather: 30 });
    if (tool === 'healing') await pickSource(page);
    const x = 12 + index * 17;
    await drag(page, { x, y: 40 }, { x: x + 8, y: 72 });
    const next = await readRaster(page);
    assert.ok(!next.data.equals(states.at(-1).data), tool + ' changes the image');
    states.push(next);
  }
  return states;
}

const assertRaster = async (page, expected, message) =>
  assert.ok((await readRaster(page)).data.equals(expected.data), message);

/** Reads the record itself, since the status can still describe the save before this one. */
async function savedSteps(page, undo, redo) {
  let steps;
  for (let i = 0; i < 80; i++) {
    const [record] = await durableRecord(page);
    steps = [record?.undo.length, record?.redo.length];
    if (steps[0] === undo && steps[1] === redo) return;
    await page.waitForTimeout(250);
  }
  assert.deepEqual(steps, [undo, redo], 'Autosave stores every step');
}
async function reload(page) {
  await page.reload();
  await page.locator('#status', { hasText: 'Recent project opened with its edit history.' }).waitFor();
}

// W04.4: autosave, reload and a project file keep each retouch stroke exactly.
export async function verifyRetouchRecovery(browser, url) {
  const { page, errors } = await bootstrapPaintPage(browser, url);
  const other = await bootstrapPaintPage(browser, url);
  try {
    await openRetouchRaster(page, { width, height, color: texture, tool: 'smudge' });
    const states = await drawStrokes(page);
    const file = await saveCombinedProject(page);
    await savedSteps(page, last, 0);
    await reload(page);
    await assertRaster(page, states[last], 'Reload keeps the retouched pixels');
    assert.deepEqual(layerPng(await saveCombinedProject(page)), layerPng(file), 'Reload keeps the layer raster');
    for (let i = last - 1; i >= 0; i--) {
      await page.locator('#undo').click();
      await assertRaster(page, states[i], `Undo restores the pixels before ${tools[i]}`);
    }
    await savedSteps(page, 0, last);
    await reload(page);
    for (let i = 1; i <= last; i++) {
      await page.locator('#redo').click();
      await assertRaster(page, states[i], `Redo after a reload restores ${tools[i - 1]}`);
    }
    await openCombinedProject(other.page, file);
    await assertRaster(other.page, states[last], 'The project file keeps the retouched pixels');
    assert.deepEqual(layerPng(await saveCombinedProject(other.page)), layerPng(file), 'A second save is identical');
    assert.deepEqual([...errors, ...other.errors], []);
    console.log('Six retouch tools keep exact pixels and history after autosave, reload and project reopen');
  } finally {
    await page.close();
    await other.page.close();
  }
}
