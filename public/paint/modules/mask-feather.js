// Generated from src/paint/engine/mask-feather.ts. Do not edit directly.
function boxPass(input, output, width, height, radius, vertical) {
  const length = vertical ? height : width;
  const lines = vertical ? width : height;
  const stride = vertical ? width : 1;
  const step = vertical ? 1 : width;
  const divisor = 2 * radius + 1;
  for (let line = 0; line < lines; line++) {
    const base = line * step;
    let sum = 0;
    for (let i = 0; i <= Math.min(radius, length - 1); i++) sum += input[base + i * stride];
    for (let i = 0; i < length; i++) {
      output[base + i * stride] = Math.round(sum / divisor);
      if (i >= radius) sum -= input[base + (i - radius) * stride];
      if (i + radius + 1 < length) sum += input[base + (i + radius + 1) * stride];
    }
  }
}
export function featherCoverage(data, width, height, radius) {
  if (radius <= 0 || !width || !height) return;
  radius = Math.min(64, Math.max(1, Math.round(radius)));
  const count = width * height;
  const a = new Uint8Array(count);
  const b = new Uint8Array(count);
  for (let i = 0; i < count; i++) a[i] = data[i * 4 + 3];
  for (const reach of [radius, radius - 1, radius - 1]) {
    boxPass(a, b, width, height, reach, false);
    boxPass(b, a, width, height, reach, true);
  }
  for (let i = 0; i < count; i++) data[i * 4 + 3] = Math.round((data[i * 4 + 3] * a[i]) / 255);
}
const nativeBlur = new WeakMap();
function hasNativeBlur(ownerDocument) {
  const cached = nativeBlur.get(ownerDocument);
  if (cached !== undefined) return cached;
  const source = ownerDocument.createElement('canvas');
  source.width = source.height = 9;
  source.getContext('2d').fillRect(4, 4, 1, 1);
  const probe = ownerDocument.createElement('canvas');
  probe.width = probe.height = 9;
  const ctx = probe.getContext('2d');
  ctx.filter = 'blur(1px)';
  ctx.drawImage(source, 0, 0);
  const center = ctx.getImageData(4, 4, 1, 1).data[3];
  const neighbour = ctx.getImageData(5, 4, 1, 1).data[3];
  const supported = center > 0 && center < 255 && neighbour > 0;
  nativeBlur.set(ownerDocument, supported);
  return supported;
}
export function featherMask(mask, radius) {
  if (radius <= 0) return mask;
  const ownerDocument = mask.ownerDocument;
  const result = ownerDocument.createElement('canvas');
  result.width = mask.width;
  result.height = mask.height;
  const ctx = result.getContext('2d');
  if (hasNativeBlur(ownerDocument)) {
    ctx.filter = 'blur(' + radius + 'px)';
    ctx.drawImage(mask, 0, 0);
    ctx.filter = 'none';
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(mask, 0, 0);
  } else {
    ctx.drawImage(mask, 0, 0);
    const pixels = ctx.getImageData(0, 0, result.width, result.height);
    featherCoverage(pixels.data, result.width, result.height, radius);
    ctx.putImageData(pixels, 0, 0);
  }
  return result;
}
