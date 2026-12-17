import type { RetouchPoint } from '../engine/retouch-stroke.js';

type View = { x: number; y: number; zoom: number };

// Paired white and black lines stay visible on any pixels of the image below.
export function createLiquifyBrushOutline(host: HTMLElement) {
  const ring = host.ownerDocument.createElement('div');
  ring.hidden = true;
  ring.setAttribute('aria-hidden', 'true');
  ring.setAttribute('data-liquify-outline', '');
  Object.assign(ring.style, {
    position: 'absolute',
    left: '0',
    top: '0',
    boxSizing: 'border-box',
    border: '1px solid #fff',
    borderRadius: '50%',
    boxShadow: '0 0 0 1px #000, inset 0 0 0 1px #000',
    background: 'radial-gradient(circle, #fff 0 1px, #000 1px 2px, transparent 2px)',
    pointerEvents: 'none',
  });
  host.append(ring);
  return {
    draw(point: RetouchPoint | null, size: number, view: View) {
      ring.hidden = !point;
      if (!point) return;
      const diameter = Math.max(6, size * view.zoom);
      ring.style.width = ring.style.height = `${diameter}px`;
      const x = point.x * view.zoom + view.x - diameter / 2;
      const y = point.y * view.zoom + view.y - diameter / 2;
      ring.style.transform = `translate(${x}px, ${y}px)`;
    },
    dispose: () => ring.remove(),
  };
}
