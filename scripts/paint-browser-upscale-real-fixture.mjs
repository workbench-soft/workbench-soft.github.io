export async function realUpscaleFixture(page, photo, name, { width = 64, height = 48 } = {}) {
  const fixture = await page.evaluate(
    async ({ photo, name, width, height }) => {
      const reference = Object.assign(document.createElement('canvas'), { width: width * 4, height: height * 4 });
      const ctx = reference.getContext('2d');
      if (photo) {
        const image = new Image();
        image.src = photo;
        await image.decode();
        const scale = Math.max(reference.width / image.width, reference.height / image.height);
        const w = image.width * scale;
        const h = image.height * scale;
        ctx.drawImage(image, (reference.width - w) / 2, (reference.height - h) / 2, w, h);
      } else {
        ctx.scale(width / 64, height / 48);
        ctx.fillStyle = '#254db5';
        ctx.fillRect(24, 20, 128, 128);
        ctx.fillStyle = '#ffb640';
        ctx.fillRect(112, 40, 112, 112);
        ctx.fillStyle = '#d040807f';
        ctx.fillRect(100, 10, 130, 40);
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        for (let x = 30; x < 145; x += 12) {
          ctx.beginPath();
          ctx.moveTo(x, 65);
          ctx.lineTo(x, 125);
          ctx.stroke();
        }
      }
      const source = Object.assign(document.createElement('canvas'), { width, height });
      const input = source.getContext('2d');
      input.imageSmoothingQuality = 'high';
      input.drawImage(reference, 0, 0, source.width, source.height);
      return {
        reference: reference.toDataURL('image/png'),
        project: {
          format: 'workbench-paint',
          version: 1,
          width: source.width,
          height: source.height,
          active: 0,
          layers: [{ name, visible: true, locked: false, opacity: 1, blend: 'source-over', png: source.toDataURL() }],
        },
      };
    },
    { photo, name, width, height },
  );
  await page.locator('#projectFile').setInputFiles({
    name: name + '.paint.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(fixture.project)),
  });
  await page.waitForFunction(
    (name) =>
      document.querySelector('#status').textContent === 'Layered project opened.' &&
      document.querySelector('#layerList').textContent.includes(name),
    name,
  );
  return fixture.reference;
}
