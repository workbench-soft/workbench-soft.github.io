import type { LiquifyBrush } from '../engine/liquify-stroke.js';
import { createLiquifyBrushOutline } from './liquify-brush-outline.js';
import { createLiquifyKeyboardBrush, type KeyboardStroke } from './liquify-keyboard-brush.js';
import { liquifyPreviewPoint, type PreviewGeometry } from './liquify-preview-point.js';
import type { createLiquifyPreviewViewport } from './liquify-preview-viewport.js';

type Ports = {
  geometry(): PreviewGeometry;
  brush(): LiquifyBrush;
  stroke: KeyboardStroke;
  zoom(ratio: number): void;
  fit(): void;
  changed(): void;
};
const edge = 24;
const offset = (at: number, size: number) => (at < 0 ? edge - at : at > size ? size - edge - at : 0);

// The host must be focusable. Pointer and keyboard share one brush position and outline.
export function bindLiquifyBrush(
  host: HTMLElement,
  canvas: HTMLCanvasElement,
  viewport: ReturnType<typeof createLiquifyPreviewViewport>,
  ports: Ports,
) {
  const listeners = new AbortController();
  const outline = createLiquifyBrushOutline(host);
  const shown = { hover: false, focus: host.ownerDocument.activeElement === host };
  const brush = createLiquifyKeyboardBrush({ ...ports, ...size(), size: () => ports.brush().size, moved: reveal });

  function size() {
    return { width: canvas.width, height: canvas.height };
  }
  function refresh() {
    outline.draw(shown.hover || shown.focus ? brush.point : null, ports.brush().size, viewport.state);
  }
  function reveal() {
    const { x, y, zoom } = viewport.state;
    viewport.pan(
      offset(brush.point.x * zoom + x, host.clientWidth),
      offset(brush.point.y * zoom + y, host.clientHeight),
    );
    refresh();
  }
  function hover(event: PointerEvent) {
    const inside = event.target instanceof Node && host.contains(event.target);
    const point = inside && liquifyPreviewPoint(event, ports.geometry(), canvas.hasPointerCapture(event.pointerId));
    shown.hover = !!point;
    if (point) brush.place(point);
    refresh();
  }
  function lift(event: PointerEvent) {
    if (event.pointerType !== 'touch') return;
    shown.hover = false;
    refresh();
  }
  function press(event: KeyboardEvent) {
    const active = ports.stroke.active;
    if (event.target !== host || !brush.press(event)) return;
    event.preventDefault();
    event.stopPropagation();
    if (active !== ports.stroke.active) ports.changed();
  }
  function focus(event: FocusEvent) {
    shown.focus = event.type === 'focus';
    if (!shown.focus && ports.stroke.active) {
      ports.stroke.finish();
      ports.changed();
    }
    refresh();
  }
  // Claimed strokes stop at the document, so follow the pointer one step earlier.
  const view = host.ownerDocument.defaultView;
  const early = { capture: true, signal: listeners.signal };
  for (const type of ['pointerdown', 'pointermove'] as const) view?.addEventListener(type, hover, early);
  for (const type of ['pointerup', 'pointercancel'] as const) view?.addEventListener(type, lift, early);
  for (const type of ['focus', 'blur'] as const) host.addEventListener(type, focus, { signal: listeners.signal });
  host.addEventListener('keydown', press, { signal: listeners.signal });
  return {
    refresh,
    dispose() {
      listeners.abort();
      outline.dispose();
    },
  };
}
