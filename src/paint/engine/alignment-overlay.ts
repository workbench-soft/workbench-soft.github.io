import { createRulerRenderer } from './ruler-renderer.js';

type SnapGuides = Partial<Record<'x' | 'y', { target: number; gap?: number }>>;

export function createAlignmentOverlay(viewport: HTMLElement, stage: HTMLElement) {
  const horizontal = document.createElement('canvas');
  const vertical = document.createElement('canvas');
  const drawHorizontal = createRulerRenderer(horizontal, false);
  const drawVertical = createRulerRenderer(vertical, true);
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
    rulers(visible: boolean, x: number, y: number, zoom: number, width: number, height: number) {
      horizontal.hidden = vertical.hidden = !visible;
      if (!visible) return;
      const dpr = window.devicePixelRatio || 1;
      drawHorizontal(viewport.clientWidth, x, zoom, width, dpr);
      drawVertical(viewport.clientHeight, y, zoom, height, dpr);
    },
    guides(guides: SnapGuides | null | undefined, zoom: number) {
      for (const [i, axis] of (['x', 'y'] as const).entries()) {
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
