const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;

/** Notes each pointer event the page gets, so a check can prove the pen reached the canvas. */
export async function watchPointers(page) {
  await page.evaluate(() => {
    window.penEvents = [];
    for (const type of ['pointerdown', 'pointermove', 'pointerup'])
      addEventListener(
        type,
        ({ pointerType, pressure, pointerId }) => window.penEvents.push({ type, pointerType, pressure, pointerId }),
        true,
      );
  });
}

export async function takePointers(page) {
  const events = await page.evaluate(() => window.penEvents.splice(0));
  const pressed = events.filter(({ type, pressure }) => type !== 'pointerup' && pressure > 0);
  return {
    types: [...new Set(events.map(({ pointerType }) => pointerType))],
    pointerId: events.at(-1)?.pointerId,
    pressure: pressed.length ? mean(pressed.map(({ pressure }) => pressure)) : 0,
  };
}

/** Sends one stroke through the browser's own input path. Forces lists the pressure of each point. */
export async function createPointerInput(page, surface) {
  const client = await page.context().newCDPSession(page);
  const box = await surface.boundingBox();
  const size = await page.locator('#image').evaluate(({ width, height }) => ({ width, height }));
  const send = (type, pointerType, { x, y }, force) =>
    client.send('Input.dispatchMouseEvent', {
      type,
      x: box.x + ((x + 0.5) * box.width) / size.width,
      y: box.y + ((y + 0.5) * box.height) / size.height,
      pointerType,
      button: type === 'mouseMoved' && !force ? 'none' : 'left',
      buttons: type === 'mouseReleased' || !force ? 0 : 1,
      clickCount: 1,
      force,
    });
  return async function stroke(pointerType, points, forces, { release = true } = {}) {
    await send('mouseMoved', pointerType, points[0], 0);
    await send('mousePressed', pointerType, points[0], forces[0]);
    for (const [i, point] of points.entries())
      if (i) await send('mouseMoved', pointerType, point, forces[i % forces.length]);
    if (release) await send('mouseReleased', pointerType, points.at(-1), 0);
  };
}
