export async function textureFixture(page) {
  const fixture = await page.evaluate(() => {
    const canvas = Object.assign(document.createElement('canvas'), { width: 128, height: 96 });
    const context = canvas.getContext('2d');
    const pixels = context.createImageData(canvas.width, canvas.height);
    for (let y = 0; y < canvas.height; y++)
      for (let x = 0; x < canvas.width; x++) {
        const i = (y * canvas.width + x) * 4;
        pixels.data.set([24 + (x % 16) * 12, 24 + (y % 16) * 12, 24 + ((x * 7 + y * 11) % 16) * 12, 255], i);
      }
    context.putImageData(pixels, 0, 0);
    const reference = canvas.toDataURL();
    context.fillStyle = '#ff00ff';
    context.fillRect(60, 46, 4, 4);
    return {
      reference,
      project: {
        format: 'workbench-paint',
        version: 1,
        width: canvas.width,
        height: canvas.height,
        active: 0,
        layers: [
          {
            name: 'Periodic texture',
            png: canvas.toDataURL(),
            visible: true,
            locked: false,
            opacity: 1,
            blend: 'source-over',
          },
        ],
      },
    };
  });
  await page.locator('#projectFile').setInputFiles({
    name: 'texture-repair.paint.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(fixture.project)),
  });
  await page.waitForFunction(() => document.getElementById('status').textContent === 'Layered project opened.');
  return fixture.reference;
}

export function compareTexture(page, reference) {
  return page.evaluate(async (reference) => {
    const actual = document.getElementById('image');
    const image = new Image();
    image.src = reference;
    await image.decode();
    if (actual.width !== image.naturalWidth || actual.height !== image.naturalHeight)
      throw new Error('Unexpected texture dimensions');
    const canvas = Object.assign(document.createElement('canvas'), { width: actual.width, height: actual.height });
    const context = canvas.getContext('2d');
    context.drawImage(image, 0, 0);
    const expected = context.getImageData(0, 0, actual.width, actual.height).data;
    const rgba = actual.getContext('2d').getImageData(0, 0, actual.width, actual.height).data;
    let different = 0;
    for (let i = 0; i < rgba.length; i += 4)
      if (
        rgba[i] !== expected[i] ||
        rgba[i + 1] !== expected[i + 1] ||
        rgba[i + 2] !== expected[i + 2] ||
        rgba[i + 3] !== expected[i + 3]
      )
        different++;
    return { pixels: actual.width * actual.height, different };
  }, reference);
}
