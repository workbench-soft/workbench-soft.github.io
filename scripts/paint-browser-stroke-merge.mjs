import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

export async function captureStrokeRaster(page) {
  const snapshot = await page.locator('#image').evaluate((canvas) => {
    const { width, height } = canvas;
    const pixels = canvas.getContext('2d').getImageData(0, 0, width, height).data;
    let encoded = '';
    for (let i = 0; i < pixels.length; i += 8192) encoded += String.fromCharCode(...pixels.subarray(i, i + 8192));
    return { width, height, pixels: btoa(encoded) };
  });
  return { ...snapshot, pixels: Buffer.from(snapshot.pixels, 'base64') };
}

export function rasterDigest(snapshot) {
  return createHash('sha256').update(snapshot.pixels).digest('hex');
}

function changed(a, b, offset) {
  return (
    a[offset] !== b[offset] ||
    a[offset + 1] !== b[offset + 1] ||
    a[offset + 2] !== b[offset + 2] ||
    a[offset + 3] !== b[offset + 3]
  );
}

// The two strokes deliberately occupy disjoint pixels; construct the oracle
// from pre-reconnect snapshots, never from a potentially stale peer.
export function expectedStrokeMerge(baseline, offline, online) {
  const { width, height, pixels } = baseline;
  for (const snapshot of [baseline, offline, online]) {
    assert.equal(snapshot.width, width, 'Stroke raster width is unchanged');
    assert.equal(snapshot.height, height, 'Stroke raster height is unchanged');
    assert.equal(snapshot.pixels.length, width * height * 4, 'Complete RGBA raster');
  }
  const merged = Buffer.from(pixels);
  let offlineChanges = 0;
  let onlineChanges = 0;
  for (let offset = 0; offset < merged.length; offset += 4) {
    const local = changed(pixels, offline.pixels, offset);
    const remote = changed(pixels, online.pixels, offset);
    assert.ok(!(local && remote), 'Independent test strokes must not overlap');
    if (local) {
      offlineChanges++;
      merged.set(offline.pixels.subarray(offset, offset + 4), offset);
    } else if (remote) {
      onlineChanges++;
      merged.set(online.pixels.subarray(offset, offset + 4), offset);
    }
  }
  assert.ok(offlineChanges > 0, 'Offline stroke must change pixels');
  assert.ok(onlineChanges > 0, 'Online stroke must change pixels');
  return rasterDigest({ pixels: merged });
}
