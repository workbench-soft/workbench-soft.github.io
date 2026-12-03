function stepFor(zoom) {
  const raw = 70 / zoom;
  const base = 10 ** Math.floor(Math.log10(raw));
  return Math.max(1, base * ([1, 2, 5, 10].find((n) => n * base >= raw) || 10));
}

function drawRuler(canvas, length, origin, zoom, size, vertical, dpr) {
  const width = vertical ? 24 : length;
  const height = vertical ? length : 24;
  const pixelWidth = Math.round(width * dpr);
  const pixelHeight = Math.round(height * dpr);
  if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
  if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#201e1b';
  ctx.fillRect(0, 0, width, height);
  ctx.font = '10px system-ui';
  ctx.fillStyle = '#eee5d5';
  ctx.strokeStyle = '#a49a8a';
  const major = stepFor(zoom);
  const minor = Math.max(1, major / 5);
  const start = Math.max(0, Math.ceil((24 - origin) / zoom / minor) * minor);
  const end = Math.min(size, (length - origin) / zoom);
  for (let value = start; value <= end; value += minor) {
    const pos = origin + value * zoom;
    const labeled = value % major === 0;
    const tick = labeled ? 8 : 4;
    ctx.beginPath();
    if (vertical) {
      ctx.moveTo(24 - tick, pos);
      ctx.lineTo(24, pos);
      if (labeled) {
        ctx.save();
        ctx.translate(10, pos + 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText(String(value), 0, 0);
        ctx.restore();
      }
    } else {
      ctx.moveTo(pos, 24 - tick);
      ctx.lineTo(pos, 24);
      if (labeled) ctx.fillText(String(value), pos + 2, 11);
    }
    ctx.stroke();
  }
}

export function createRulerRenderer(canvas, vertical) {
  let previous = [];
  return (length, origin, zoom, size, dpr) => {
    const next = [length, origin, zoom, size, dpr];
    if (next.every((value, index) => value === previous[index])) return;
    drawRuler(canvas, length, origin, zoom, size, vertical, dpr);
    previous = next;
  };
}
