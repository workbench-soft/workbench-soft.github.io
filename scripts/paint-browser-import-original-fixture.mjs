/** A 100 x 100 project and a 200 x 100 picture that has to shrink to fit it. */
export function importFixture(page) {
  return page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 100;
    const project = {
      format: 'workbench-paint',
      version: 1,
      width: 100,
      height: 100,
      active: 0,
      layers: [
        { name: 'Base', visible: true, locked: false, opacity: 1, blend: 'source-over', png: canvas.toDataURL() },
      ],
    };
    canvas.width = 200;
    canvas.height = 100;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f00';
    ctx.fillRect(0, 0, 200, 100);
    ctx.fillStyle = '#00f';
    ctx.fillRect(100, 0, 100, 100);
    return { project, png: canvas.toDataURL() };
  });
}
