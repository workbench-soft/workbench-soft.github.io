export async function openSelectionCorrectionFixture(page) {
  const project = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    for (let x = 0; x < 256; x++) {
      const value = Math.round(25 + (155 * x) / 255);
      ctx.fillStyle = 'rgb(' + value + ',' + value + ',' + value + ')';
      ctx.fillRect(x, 0, 1, 64);
    }
    return {
      format: 'workbench-paint',
      version: 1,
      width: 256,
      height: 64,
      active: 0,
      layers: [
        {
          name: 'Gradient',
          visible: true,
          locked: false,
          opacity: 1,
          blend: 'source-over',
          png: canvas.toDataURL('image/png'),
        },
      ],
    };
  });
  const open = async (data) => {
    await page.locator('#projectFile').setInputFiles({
      name: 'selection.paint.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(data)),
    });
    await page.waitForFunction(() => document.querySelector('#status').textContent === 'Layered project opened.');
  };
  await open(project);
  return { project, open };
}
