import assert from 'node:assert/strict';

export async function importUpscaleResourceProject(page) {
  const project = await page.evaluate(() => {
    const canvas = Object.assign(document.createElement('canvas'), { width: 210, height: 110 });
    const context = canvas.getContext('2d');
    context.fillStyle = '#cc4010';
    context.fillRect(0, 0, 100, 110);
    context.fillStyle = '#204080';
    context.fillRect(100, 0, 110, 55);
    context.fillStyle = '#40a06080';
    context.fillRect(100, 55, 110, 55);
    return {
      format: 'workbench-paint',
      version: 1,
      width: canvas.width,
      height: canvas.height,
      active: 0,
      layers: [
        {
          name: 'Resource fixture',
          png: canvas.toDataURL(),
          opacity: 1,
          blend: 'source-over',
          visible: true,
          locked: false,
        },
      ],
    };
  });
  await page.locator('#projectFile').setInputFiles({
    name: 'upscale-resources.paint.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(project)),
  });
  await page.waitForFunction(() => document.getElementById('status').textContent === 'Layered project opened.');
}

export function resourceArtwork(page) {
  return page.evaluate(() => {
    const canvas = document.getElementById('image');
    return {
      width: canvas.width,
      height: canvas.height,
      png: canvas.toDataURL(),
      title: document.title,
      layers: document.getElementById('layerList').textContent,
      undo: document.getElementById('undo').disabled,
      redo: document.getElementById('redo').disabled,
    };
  });
}

export function assertResourceRelease(events) {
  const created = events.filter(({ type }) => type === 'session-create').map(({ id }) => id);
  const released = events.filter(({ type }) => type === 'session-release');
  assert.ok(created.length > 0, 'The actual worker created inference sessions.');
  assert.deepEqual(
    released.map(({ id }) => id),
    created,
    'Every attempt releases its own session exactly once.',
  );
  assert.ok(
    released.every(({ inputs, outputs }) => inputs === 0 && outputs === 0),
    'Release follows tensor disposal.',
  );
  for (const kind of ['input', 'output'])
    assert.equal(
      events.filter(({ type }) => type === kind + '-create').length,
      events.filter(({ type }) => type === kind + '-dispose').length,
      kind + ' tensor ownership is balanced',
    );
}

export async function assertResourcePreview(page) {
  const result = await page.locator('#upscalePreview').evaluate((canvas) => {
    const original = document.getElementById('image').getContext('2d');
    const context = canvas.getContext('2d');
    return {
      width: canvas.width,
      height: canvas.height,
      samples: [
        [10, 10],
        [150, 20],
        [150, 90],
      ].map(([x, y]) => ({
        original: [...original.getImageData(x, y, 1, 1).data],
        enhanced: [...context.getImageData(x * 2, y * 2, 1, 1).data],
      })),
    };
  });
  assert.equal(result.width, 420);
  assert.equal(result.height, 220);
  for (const { original, enhanced } of result.samples) assert.deepEqual(enhanced, original, 'Exact RGBA interior.');
}
