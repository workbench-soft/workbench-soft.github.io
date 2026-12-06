import assert from 'node:assert/strict';

export async function verifyLargeRasterStrokes(page) {
  const result = await page.evaluate(async () => {
    const { createCloneStamp } = await import('/paint/modules/clone-stamp.js');
    const { paintFeatheredSegment } = await import('/paint/modules/brush-feather.js');
    const make = (width, height) => Object.assign(document.createElement('canvas'), { width, height });
    const source = make(3200, 2400);
    const target = make(3200, 2400);
    const dab = make(1, 1);
    const sc = source.getContext('2d');
    const lc = target.getContext('2d', { willReadFrequently: true });
    sc.fillStyle = '#c86432';
    sc.fillRect(0, 0, 100, 100);
    const reads = [];
    const draws = [];
    const read = lc.getImageData.bind(lc);
    lc.getImageData = (...args) => {
      reads.push(args[2] * args[3]);
      return read(...args);
    };
    const dc = dab.getContext('2d', { willReadFrequently: true });
    const draw = dc.drawImage.bind(dc);
    dc.drawImage = (...args) => {
      draws.push(args.length === 9 ? args[3] * args[4] : args[0].width * args[0].height);
      return draw(...args);
    };
    const clone = createCloneStamp(dab, source, lc);
    const a = { x: 1200.5, y: 1000.5 };
    const b = { x: 1240.5, y: 1000.5 };
    clone.cloneDab(a, { width: 16, feather: 0, offset: { x: -1180, y: -980 } });
    clone.cloneLine(a, b, { width: 16, feather: 0, offset: { x: -1180, y: -980 } });
    const center = [...read(1220, 1000, 1, 1).data];
    const outside = [...read(1220, 1015, 1, 1).data];
    const edge = { x: 1600.5, y: 1200.5 };
    clone.cloneDab(edge, { width: 16, feather: 0, offset: { x: -1601, y: -1180 } });
    const clipped = [...read(1598, 1200, 1, 1).data];
    const inside = [...read(1603, 1200, 1, 1).data];
    paintFeatheredSegment(lc, { x: 1800.5, y: 1500.5 }, { x: 1840.5, y: 1500.5 }, 16, '#123456', 0);
    const brush = [...read(1820, 1500, 1, 1).data];
    source.width = source.height = target.width = target.height = 0;
    return { reads, draws, center, outside, clipped, inside, brush };
  });
  assert.ok(result.reads.length > 0 && Math.max(...result.reads) < 2048, 'bounded stroke readback');
  assert.ok(result.draws.length > 0 && Math.max(...result.draws) < 2048, 'bounded clone source sampling');
  assert.deepEqual(result.center, [200, 100, 50, 255]);
  assert.deepEqual(result.outside, [0, 0, 0, 0]);
  assert.deepEqual(result.clipped, [0, 0, 0, 0], 'outside source stays transparent');
  assert.deepEqual(result.inside, [200, 100, 50, 255], 'source edge is clipped without shifting');
  assert.deepEqual(result.brush, [18, 52, 86, 255]);
  console.log('7.68 MP bounded brush/clone sampling:', Math.max(...result.reads), Math.max(...result.draws));
}
