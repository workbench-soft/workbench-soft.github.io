export async function openLockedAutoFixture(page, highlight = null) {
  const fixture = await page.evaluate((highlight) => {
    const canvas = Object.assign(document.createElement('canvas'), { width: 257, height: 32 });
    const ctx = canvas.getContext('2d');
    for (let x = 0; x < 256; x++) {
      const shade = highlight === null ? 78 + Math.round((80 * x) / 255) : 25 + Math.round((155 * x) / 255);
      const cast = highlight === null ? 7 : 0;
      ctx.fillStyle = `rgb(${shade + cast},${shade},${shade - cast})`;
      ctx.fillRect(x, 0, 1, 32);
    }
    ctx.fillStyle = highlight === null ? 'rgb(180,180,216)' : `rgb(${highlight},${highlight},${highlight})`;
    ctx.fillRect(256, 0, 1, 32);
    return {
      format: 'workbench-paint',
      version: 1,
      width: 257,
      height: 32,
      active: 0,
      layers: [
        { name: 'Warm cast', png: canvas.toDataURL(), visible: true, locked: false, opacity: 1, blend: 'source-over' },
      ],
    };
  }, highlight);
  await page.locator('#projectFile').setInputFiles({
    name: 'locked-auto.paint.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(fixture)),
  });
  await page.waitForFunction(() => document.querySelector('#status').textContent === 'Layered project opened.');
}
