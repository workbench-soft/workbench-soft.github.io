/** A two-color source and, when needed, a separate transparent target. */
export function liquifyEditorProject(page, withSecondLayer = false) {
  return page.evaluate((secondLayer) => {
    const width = 96;
    const height = 64;
    const canvas = Object.assign(document.createElement('canvas'), { width, height });
    const context = canvas.getContext('2d');
    context.fillStyle = '#d64135';
    context.fillRect(0, 0, 48, height);
    context.fillStyle = '#3467c2';
    context.fillRect(48, 0, 48, height);
    const layer = { visible: true, locked: false, opacity: 1, blend: 'source-over' };
    const layers = [{ ...layer, name: 'Liquify source', png: canvas.toDataURL() }];
    if (secondLayer) {
      context.clearRect(0, 0, width, height);
      layers.push({ ...layer, name: 'Other layer', png: canvas.toDataURL() });
    }
    return {
      format: 'workbench-paint',
      version: 1,
      width,
      height,
      active: 0,
      layers,
    };
  }, withSecondLayer);
}
