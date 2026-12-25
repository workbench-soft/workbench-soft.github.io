/** Finds where the page starts on the screen with one tap that the editor does not see. */
export async function phoneInput(tab) {
  await tab.evaluate(() => {
    const read = (event) => {
      event.stopImmediatePropagation();
      event.preventDefault();
      window.paintTap ??= { x: event.clientX, y: event.clientY };
    };
    const names = ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'touchstart', 'touchend'];
    for (const name of names) addEventListener(name, read, { capture: true, passive: false });
    window.paintTapDone = () => names.forEach((name) => removeEventListener(name, read, { capture: true }));
    window.paintPointers = [];
    addEventListener('pointerdown', ({ pointerType }) => window.paintPointers.push(pointerType), true);
  });
  const at = { x: 500, y: 1200 };
  await tab.touch('touchscreen', 'tap', String(at.x), String(at.y));
  await tab.until(() => !!window.paintTap, 'the first tap');
  await tab.wait(500);
  const { tap, ratio } = await tab.evaluate(() => {
    window.paintTapDone();
    window.paintPointers.length = 0;
    return { tap: window.paintTap, ratio: devicePixelRatio };
  });
  const point = ([x, y]) =>
    tab.evaluate(
      (left, top) => {
        const image = document.querySelector('#image');
        const box = document.querySelector('#stage').getBoundingClientRect();
        return [box.x + (left * box.width) / image.width, box.y + (top * box.height) / image.height];
      },
      x,
      y,
    );
  const screen = async (place) => {
    const [x, y] = await point(place);
    return [Math.round(at.x + (x - tap.x) * ratio), Math.round(at.y + (y - tap.y) * ratio)].map(String);
  };
  const stroke = async (device, from, to, ms = 400) => {
    const places = [...(await screen(from)), ...(await screen(to))];
    await tab.evaluate(() => {
      window.paintLifted = false;
      window.paintEvents = [];
      const note = ({ type, clientX, clientY, target }) =>
        window.paintEvents.push([type, Math.round(clientX), Math.round(clientY), target.id || target.tagName]);
      for (const type of ['pointerdown', 'pointercancel', 'pointerup'])
        addEventListener(type, note, { capture: true, once: true });
      addEventListener('pointerup', () => (window.paintLifted = true), { capture: true, once: true });
    });
    await tab.touch(device, 'swipe', ...places, String(ms));
    await tab.until(() => window.paintLifted, 'the end of a stroke');
    await tab.wait(400);
  };
  return { point, stroke };
}
