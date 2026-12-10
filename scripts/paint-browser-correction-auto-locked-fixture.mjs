export async function openLockedAutoFixture(page) {
  const fixture = await page.evaluate(() => {
    const canvas = Object.assign(document.createElement('canvas'), { width: 257, height: 32 });
    const ctx = canvas.getContext('2d');
    for (let x = 0; x < 256; x++) {
      const shade = 78 + Math.round((80 * x) / 255);
      ctx.fillStyle = `rgb(${shade + 7},${shade},${shade - 7})`;
      ctx.fillRect(x, 0, 1, 32);
    }
    ctx.fillStyle = 'rgb(180,180,216)';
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
  });
  await page.locator('#projectFile').setInputFiles({
    name: 'locked-auto.paint.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(fixture)),
  });
  await page.waitForFunction(() => document.querySelector('#status').textContent === 'Layered project opened.');
}
