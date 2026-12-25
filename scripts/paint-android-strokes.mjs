import assert from 'node:assert/strict';

/** The picture and the state of both history buttons, short enough to compare. */
export const snapshot = (tab) =>
  tab.evaluate(async () => {
    const canvas = document.querySelector('#image');
    const { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
    const enabled = (id) => !document.getElementById(id).disabled;
    return { pixels: hash.toHex?.() ?? hash.join(), undo: enabled('undo'), redo: enabled('redo') };
  });

export const press = async (tab, selector) => {
  await tab.evaluate((target) => document.querySelector(target).click(), selector);
  await tab.wait(300);
};

export async function verifyPhoneStrokes(tab, input) {
  await press(tab, '[data-tool="brush"]');
  const start = await snapshot(tab);
  const states = [start];
  for (const [device, y] of [
    ['touchscreen', 200],
    ['stylus', 350],
  ]) {
    await input.stroke(device, [200, y], [700, y]);
    states.push(await snapshot(tab));
    const seen = await tab.evaluate(() => JSON.stringify(window.paintEvents));
    assert.notEqual(states.at(-1).pixels, states.at(-2).pixels, `${device} draws, the page got ${seen}`);
  }
  assert.deepEqual(await tab.evaluate(() => window.paintPointers), ['touch', 'pen'], 'Android names each pointer');
  for (const state of [states[1], states[0]]) {
    await press(tab, '#undo');
    assert.equal((await snapshot(tab)).pixels, state.pixels, 'Undo restores each pixel');
  }
  // Android's input command has one finger, so the pinch comes through the browser.
  const pinch = async (type, places) => {
    const touchPoints = await Promise.all(places.map(async (place, id) => ({ id, ...(await spot(place)) })));
    await tab.send('Input.dispatchTouchEvent', { type, touchPoints });
  };
  const spot = async (place) => {
    const [x, y] = await input.point(place);
    return { x, y };
  };
  const width = () => tab.evaluate(() => document.querySelector('#stage').getBoundingClientRect().width);
  const before = await width();
  const wide = await Promise.all([spot([200, 150]), spot([760, 450])]);
  await pinch('touchStart', [[400, 250]]);
  await pinch('touchStart', [[400, 250], [560, 350]]); // prettier-ignore
  await tab.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: wide.map((at, id) => ({ id, ...at })) });
  await pinch('touchEnd', []);
  await tab.wait(300);
  assert.ok((await width()) > before * 1.5, 'Two fingers zoom in');
  assert.deepEqual(await snapshot(tab), { ...start, redo: true }, 'A pinch leaves the picture and history alone');
  await press(tab, '#fit');
}
