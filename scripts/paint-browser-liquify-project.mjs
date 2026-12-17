/** A local project with one two-color layer, so any warp changes pixels. */
export function liquifyEditorProject(page) {
  return page.evaluate(() => {
    const width = 96;
    const height = 64;
    const canvas = Object.assign(document.createElement('canvas'), { width, height });
    const context = canvas.getContext('2d');
    context.fillStyle = '#d64135';
    context.fillRect(0, 0, 48, height);
    context.fillStyle = '#3467c2';
    context.fillRect(48, 0, 48, height);
    const layer = { name: 'Liquify source', visible: true, locked: false, opacity: 1, blend: 'source-over' };
    return {
      format: 'workbench-paint',
      version: 1,
      width,
      height,
      active: 0,
      layers: [{ ...layer, png: canvas.toDataURL() }],
    };
  });
}
