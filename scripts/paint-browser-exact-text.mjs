import assert from 'node:assert/strict';
import { assertExactPixels, openExactProject, pixelDifference, readArtwork } from './paint-browser-exact-fixture.mjs';
import { saveCombinedProject } from './paint-browser-combined-project.mjs';
import { verifyTextReopens } from './paint-browser-exact-text-reopen.mjs';
import { addText, textSteps } from './paint-browser-exact-text-steps.mjs';

const undo = (page) => page.locator('#undo').click();
const redo = (page) => page.locator('#redo').click();
/** The first text has to equal what the browser draws for the same words, font, place and color. */
async function verifyFirstText(page) {
  await openExactProject(page);
  await addText(page);
  const file = await saveCombinedProject(page);
  const { layers, active, width, height } = JSON.parse(file);
  const { count, shown } = await page.evaluate(
    async ({ text, png, width, height }) => {
      const context = () => Object.assign(document.createElement('canvas'), { width, height }).getContext('2d');
      const [drawn, saved] = [context(), context()];
      drawn.font = 'italic bold 34px serif';
      drawn.fillStyle = '#c02468';
      drawn.textBaseline = 'top';
      text.value.split('\n').forEach((line, i) => drawn.fillText(line, 38, 12 + i * 34 * 1.2));
      const image = Object.assign(new Image(), { src: png });
      await image.decode();
      saved.drawImage(image, 0, 0);
      const [a, b] = [drawn, saved].map((context) => context.getImageData(0, 0, width, height).data);
      let count = 0;
      let shown = 0;
      // Alpha holds the shape. The browser's own PNG reader may round the color of a faint edge.
      for (let i = 3; i < a.length; i += 4) {
        if (a[i]) shown++;
        if (a[i] !== b[i]) count++;
      }
      return { count, shown };
    },
    { text: layers[active].text, png: layers[active].png, width, height },
  );
  assert.ok(shown > 500, 'The text covers ' + shown + ' pixels');
  assert.equal(count, 0, 'The text layer has the shape of the same text drawn by the browser');
}

async function verifyHistory(page) {
  await openExactProject(page);
  const states = [await readArtwork(page)];
  for (const [name, run] of textSteps) {
    await run(page);
    states.push(await readArtwork(page));
    assert.ok(pixelDifference(states.at(-1), states.at(-2)).count > 0, name + ' changes the artwork');
    await undo(page);
    assertExactPixels(await readArtwork(page), states.at(-2), name + ': Undo');
    await redo(page);
    assertExactPixels(await readArtwork(page), states.at(-1), name + ': Redo');
  }
  for (const [step, order] of [
    [undo, [...states.keys()].reverse().slice(1)],
    [redo, [...states.keys()].slice(1)],
  ])
    for (const i of order) {
      await step(page);
      assertExactPixels(await readArtwork(page), states[i], 'Text history, state ' + i);
    }
}

/** Text layers keep each pixel through Undo, Redo, saving and reopening. */
export async function verifyExactText(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    await verifyFirstText(page);
    await verifyHistory(page);
    const reopened = await verifyTextReopens(page);
    assert.deepEqual(errors, []);
    console.log(
      'Exact pixels: ' +
        textSteps.length +
        ' text steps match on Undo and Redo' +
        (reopened ? ' and after reopening' : ''),
    );
  } finally {
    await page.close();
  }
}
