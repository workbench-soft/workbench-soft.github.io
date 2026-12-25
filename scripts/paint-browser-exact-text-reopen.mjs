import assert from 'node:assert/strict';
import { assertExactPixels, openExactProject, readArtwork } from './paint-browser-exact-fixture.mjs';
import { openCombinedProject, saveCombinedProject } from './paint-browser-combined-project.mjs';
import { editText, press, textSteps } from './paint-browser-exact-text-steps.mjs';

const undo = (page) => page.locator('#undo').click();
const activeText = (file) => {
  const { active, layers } = JSON.parse(file);
  return layers[active].text;
};

/**
 * WebKit on Windows smooths each color channel of a letter on its own. Its color can pass its
 * alpha, and neither getImageData nor a PNG can hold such a pixel, so a file cannot repeat it.
 */
function textKeepsValidPixels(page) {
  return page.evaluate(() => {
    const [width, height] = [120, 60];
    const context = () => Object.assign(document.createElement('canvas'), { width, height }).getContext('2d');
    const text = context();
    text.font = 'italic bold 34px serif';
    text.fillStyle = '#ffffff';
    text.fillText('Ag&W', 5, 40);
    const { data } = text.getImageData(0, 0, width, height);
    // Smooth white letters stay white. One color channel apart from the others shows the limit.
    return data.every((value, i) => i % 4 === 3 || !data[i | 3] || Math.abs(value - data[(i >> 2) << 2]) <= 1);
  });
}

async function moveUp(page) {
  await press(page, 'Shift+ArrowUp');
  const moved = await readArtwork(page);
  await undo(page);
  return moved;
}

/** Saves and opens the project. The words, not the saved picture, have to draw the next move. */
async function verifyReopen(page, name) {
  const picture = await readArtwork(page);
  const moved = await moveUp(page);
  assertExactPixels(await readArtwork(page), picture, name + ': Undo of a move');
  const file = await saveCombinedProject(page);
  const text = activeText(file);
  await openCombinedProject(page, file);
  assertExactPixels(await readArtwork(page), picture, name + ': reopened');
  assert.deepEqual(JSON.parse(await saveCombinedProject(page)), JSON.parse(file), name + ': the same file again');
  if (text) assert.equal(await editText(page), text.value, name + ': the words stay editable');
  assertExactPixels(await moveUp(page), moved, name + ': the same move after reopening');
  assertExactPixels(await readArtwork(page), picture, name + ': Undo after reopening');
  return Boolean(text);
}

/** Each step is saved and opened again. Returns false where the browser cannot repeat its own text. */
export async function verifyTextReopens(page) {
  if (!(await textKeepsValidPixels(page))) {
    console.log('Engine limit: text is stored with color above alpha, so reopened text is not compared');
    return false;
  }
  await openExactProject(page);
  const editable = [];
  for (const [name, run] of textSteps) {
    await run(page);
    editable.push(await verifyReopen(page, name));
  }
  assert.deepEqual(editable, [...Array(textSteps.length - 1).fill(true), false], 'Only the brush ends the text');
  return true;
}
