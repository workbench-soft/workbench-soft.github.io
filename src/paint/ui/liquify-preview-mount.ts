import { bindLiquifyBrush } from './liquify-preview-brush.js';
import { attachPreviewCanvas } from './liquify-preview-canvas.js';
import { bindLiquifyPreviewDom } from './liquify-preview-dom.js';
import { createLiquifyPreviewViewport } from './liquify-preview-viewport.js';

type Ports = Omit<Parameters<typeof bindLiquifyPreviewDom>[1], 'geometry' | 'navigate'> & {
  /** Runs when a keyboard stroke starts or ends. */
  onKeyboardStroke?(): void;
};

// The host is a dedicated positioned, clipped canvas viewport, with no padding.
// Its chrome, accessible name, focus and session lifetime remain host-owned.
export function mountLiquifyPreview(host: HTMLElement, canvas: HTMLCanvasElement, ports: Ports) {
  const detach = attachPreviewCanvas(host, canvas);
  const viewport = createLiquifyPreviewViewport({ width: canvas.width, height: canvas.height }, (view) => {
    canvas.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.zoom})`;
    brush.refresh();
  });
  function geometry() {
    const { left, top, width, height } = canvas.getBoundingClientRect();
    return { left, top, width, height, imageWidth: canvas.width, imageHeight: canvas.height };
  }
  const binding = bindLiquifyPreviewDom(
    canvas,
    {
      ...ports,
      geometry,
      navigate(points) {
        const rect = host.getBoundingClientRect();
        viewport.navigate(
          points.map((point) => ({
            pointerId: point.pointerId,
            x: point.clientX - rect.left - host.clientLeft,
            y: point.clientY - rect.top - host.clientTop,
          })),
        );
      },
    },
    host,
  );
  const brush = bindLiquifyBrush(host, canvas, viewport, {
    geometry,
    brush: ports.brush,
    stroke: binding.keyboard,
    zoom,
    fit,
    changed: () => ports.onKeyboardStroke?.(),
  });
  let size = { width: 0, height: 0 };
  function resize() {
    const next = { width: host.clientWidth, height: host.clientHeight };
    if (size.width === next.width && size.height === next.height) return;
    size = next;
    binding.reset();
    viewport.resize(next);
  }
  const observer = new ResizeObserver(resize);
  resize();
  observer.observe(host);
  let disposed = false;
  function fit() {
    if (disposed) return;
    binding.finish();
    viewport.fit();
  }
  function zoom(ratio: number) {
    if (disposed || !Number.isFinite(ratio) || ratio <= 0) return;
    binding.finish();
    viewport.zoom(viewport.state.zoom * ratio);
  }
  return {
    get view() {
      return viewport.state;
    },
    get keyboardStroke() {
      return binding.keyboard.active;
    },
    finish: binding.finish,
    discard: binding.discard,
    reset: binding.reset,
    refresh: brush.refresh,
    fit,
    zoom,
    pan(dx: number, dy: number) {
      if (disposed) return;
      binding.finish();
      viewport.pan(dx, dy);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      observer.disconnect();
      brush.dispose();
      binding.dispose();
      detach();
    },
  };
}
