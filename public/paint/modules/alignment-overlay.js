function stepFor(zoom) {
  const raw = 70 / zoom;
  const base = 10 ** Math.floor(Math.log10(raw));
  return Math.max(1, base * ([1, 2, 5, 10].find((n) => n * base >= raw) || 10));
}

function drawRuler(canvas, length, origin, zoom, size, vertical) {
  const dpr = window.devicePixelRatio || 1;
  const width = vertical ? 24 : length;
  const height = vertical ? length : 24;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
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

export function createAlignmentOverlay(viewport, stage) {
  const horizontal = document.createElement('canvas');
  const vertical = document.createElement('canvas');
  const lines = ['x', 'y'].map((axis) => {
    const line = document.createElement('div');
    line.className = 'alignment-line alignment-' + axis;
    line.hidden = true;
    stage.append(line);
    return line;
  });
  horizontal.className = 'paint-ruler paint-ruler-horizontal';
  vertical.className = 'paint-ruler paint-ruler-vertical';
  for (const canvas of [horizontal, vertical]) canvas.setAttribute('aria-hidden', 'true');
  viewport.append(horizontal, vertical);
  return {
    rulerElements: { x: vertical, y: horizontal },
    rulers(visible, x, y, zoom, width, height) {
      horizontal.hidden = vertical.hidden = !visible;
      if (!visible) return;
      drawRuler(horizontal, viewport.clientWidth, x, zoom, width, false);
      drawRuler(vertical, viewport.clientHeight, y, zoom, height, true);
    },
    guides(guides, zoom) {
      for (const [i, axis] of ['x', 'y'].entries()) {
        const line = lines[i];
        const hit = guides?.[axis];
        line.hidden = !hit;
        if (hit) {
          line.style[axis === 'x' ? 'left' : 'top'] = hit.target * zoom + 'px';
          line.textContent = hit.gap === undefined ? '' : 'Equal gap: ' + hit.gap + ' px';
          line.classList.toggle('alignment-gap', hit.gap !== undefined);
        }
      }
    },
  };
}
