export async function openSelectionResizeFixture(page) {
  const png = await page.evaluate(() => {
    const canvas = Object.assign(document.createElement('canvas'), { width: 128, height: 128 });
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ff000080';
    ctx.fillRect(28, 28, 8, 8);
    ctx.fillStyle = '#00ff00';
    ctx.fillRect(98, 98, 8, 8);
    return canvas.toDataURL();
  });
  const project = {
    format: 'workbench-paint',
    version: 1,
    width: 128,
    height: 128,
    active: 0,
    layers: [{ name: 'Resize fixture', png, visible: true, locked: false, opacity: 1, blend: 'source-over' }],
  };
  await page.locator('#projectFile').setInputFiles({
    name: 'selection-resize.paint.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(project)),
  });
}
