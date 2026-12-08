import assert from 'node:assert/strict';

export const commands = [
  ...Array(8).fill(']'),
  ...Array(8).fill('['),
  ...Array.from({ length: 4 }, () => ['Control+Shift+ArrowRight', 'Control+Shift+ArrowDown']).flat(),
  'Control+Shift+ArrowLeft',
];

// Independent closed-form oracle for this specific two-color fixture.
// Rotation is around its original center; axis-aligned scaling anchors its top-left.
export function expectedAffine(count) {
  if (count <= 16) {
    const angle = (Math.min(count, 16 - count) * Math.PI) / 12;
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    return [c, s, -s, c, 1012 * (1 - c) + 912 * s, 912 * (1 - c) - 1012 * s];
  }
  const increases = Math.min(8, count - 16);
  const sx = (24 + 10 * Math.ceil(increases / 2) - (count === 25 ? 10 : 0)) / 24;
  const sy = (24 + 10 * Math.floor(increases / 2)) / 24;
  return [sx, 0, 0, sy, 1000 * (1 - sx), 900 * (1 - sy)];
}

export function matchesAffine(actual, expected) {
  return (
    Array.isArray(actual) && actual.length === 6 && actual.every((value, i) => Math.abs(value - expected[i]) < 1e-7)
  );
}

export async function checkAffinePixels(page, count) {
  const result = await page.locator('#image').evaluate(async (canvas, matrix) => {
    const ctx = canvas.getContext('2d');
    const [a, b, c, d, e, f] = matrix;
    const det = a * d - b * c;
    const pixels = ctx.getImageData(960, 860, 128, 128).data;
    const expected = { red: [255, 0, 0, 255], blue: [0, 0, 255, 255], white: [255, 255, 255, 255] };
    const checked = { red: 0, blue: 0, white: 0 };
    let mismatch = null;
    for (let row = 0; row < 128; row++) {
      for (let col = 0; col < 128; col++) {
        const dx = 960 + col + 0.5 - e;
        const dy = 860 + row + 0.5 - f;
        const x = (d * dx - c * dy) / det - 1000;
        const y = (-b * dx + a * dy) / det - 900;
        let color;
        if (x < -3 || x > 27 || y < -3 || y > 27) color = 'white';
        else if (y > 3 && y < 21 && x > 3 && x < 9) color = 'red';
        else if (y > 3 && y < 21 && x > 15 && x < 21) color = 'blue';
        if (!color) continue;
        checked[color]++;
        const offset = (row * 128 + col) * 4;
        if (!mismatch && expected[color].some((value, i) => pixels[offset + i] !== value)) {
          mismatch = { row, col, color, actual: [...pixels.subarray(offset, offset + 4)] };
        }
      }
    }
    const far = [
      [100, 100],
      [3999, 1999],
      [2000, 1000],
    ].map(([x, y]) => [...ctx.getImageData(x, y, 1, 1).data]);
    const digest = [...new Uint8Array(await crypto.subtle.digest('SHA-256', pixels))]
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
    return { checked, mismatch, far, digest };
  }, expectedAffine(count));
  assert.equal(
    result.mismatch,
    null,
    'exact interior/background at affine command ' + count + ': ' + JSON.stringify(result.mismatch),
  );
  assert.ok(result.checked.red > 0 && result.checked.blue > 0 && result.checked.white > 0);
  assert.deepEqual(
    result.far,
    Array.from({ length: 3 }, () => [255, 255, 255, 255]),
  );
  return { digest: result.digest, checked: result.checked };
}
