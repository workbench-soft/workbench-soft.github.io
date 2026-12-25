import assert from 'node:assert/strict';

export async function relayPresence(from, to) {
  const states = await from.evaluate(() => window.paintCollaboration.presence.export());
  await to.evaluate((states) => window.paintCollaboration.presence.apply(states), states);
}

export async function hoverPresence(page, point) {
  const end = Date.now() + 10_000;
  // The stage can still move after a role change, so aim again until the cursor lands.
  while (Date.now() < end) {
    const box = await page.locator('#stage').boundingBox();
    await page.mouse.move(box.x + (point.x * box.width) / 960, box.y + (point.y * box.height) / 600);
    const landed = page.waitForFunction(
      (point) => {
        const cursor = window.paintCollaboration.presence.local()?.cursor;
        return cursor && Math.abs(cursor.x - point.x) < 2 && Math.abs(cursor.y - point.y) < 2;
      },
      point,
      { timeout: 1000 },
    );
    if (
      await landed.then(
        () => true,
        () => false,
      )
    )
      return;
  }
  throw new Error(`The cursor did not reach ${point.x}, ${point.y}.`);
}

export async function assertPresencePixel(page, point, color, exists = true) {
  await page.waitForFunction(
    ({ point, color, exists }) => {
      const canvas = document.querySelector('.shared-presence-overlay');
      const stage = document.getElementById('stage').getBoundingClientRect();
      const box = canvas.getBoundingClientRect();
      const x = Math.round(stage.x - box.x + (point.x * stage.width) / 960);
      const y = Math.round(stage.y - box.y + (point.y * stage.height) / 600);
      const values = canvas.getContext('2d').getImageData(x - 2, y - 2, 17, 19).data;
      const rgb = color.match(/[a-f\d]{2}/gi).map((hex) => parseInt(hex, 16));
      let colored = false;
      for (let i = 0; i < values.length; i += 4)
        if (values[i + 3] > 50 && rgb.every((value, channel) => Math.abs(value - values[i + channel]) < 4))
          colored = true;
      return colored === exists;
    },
    { point, color, exists },
  );
}

export async function assertEmptyPresence(page) {
  await page.waitForFunction(() => {
    const canvas = document.querySelector('.shared-presence-overlay');
    const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
    for (let i = 3; i < pixels.length; i += 4) if (pixels[i]) return false;
    return true;
  });
}

export async function captureParticipants(page) {
  await page.evaluate(() => {
    window.paintParticipantProbe = {
      snapshot: window.paintCollaboration.presence.participants(),
      rows: [...document.querySelectorAll('.shared-participants li')],
    };
  });
}

export async function assertStableParticipants(page) {
  assert.equal(
    await page.evaluate(() => {
      const before = window.paintParticipantProbe;
      return (
        before.snapshot === window.paintCollaboration.presence.participants() &&
        before.rows.every((row, index) => row === document.querySelectorAll('.shared-participants li')[index])
      );
    }),
    true,
    'Pointer samples preserve participant store snapshots and keyed name rows',
  );
}
