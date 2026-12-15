import { bindLiquifyPreviewDom } from './liquify-preview-dom.js';
import { createLiquifyPreviewViewport } from './liquify-preview-viewport.js';

type Ports = Omit<Parameters<typeof bindLiquifyPreviewDom>[1], 'geometry' | 'navigate'>;

// The host is a dedicated positioned, clipped canvas viewport, with no padding.
// Its chrome, accessible name, focus and session lifetime remain host-owned.
export function mountLiquifyPreview(host: HTMLElement, canvas: HTMLCanvasElement, ports: Ports) {
  if (canvas.parentNode || canvas.ownerDocument !== host.ownerDocument) throw new Error('Expected detached preview.');
  const style = canvas.getAttribute('style');
  const width = canvas.width,
    height = canvas.height;
  const viewport = createLiquifyPreviewViewport({ width, height }, (view) => {
    canvas.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.zoom})`;
  });
  Object.assign(canvas.style, {
    position: 'absolute',
    left: '0',
    top: '0',
    width: `${width}px`,
    height: `${height}px`,
    maxWidth: 'none',
    maxHeight: 'none',
    transformOrigin: '0 0',
    display: 'block',
    touchAction: 'none',
  });
  host.append(canvas);
  const binding = bindLiquifyPreviewDom(
    canvas,
    {
      ...ports,
      geometry() {
        const { left, top, width, height } = canvas.getBoundingClientRect();
        return { left, top, width, height, imageWidth: canvas.width, imageHeight: canvas.height };
      },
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
  return {
    get view() {
      return viewport.state;
    },
    finish: binding.finish,
    discard: binding.discard,
    reset: binding.reset,
    fit() {
      if (disposed) return;
      binding.finish();
      viewport.fit();
    },
    zoom(ratio: number) {
      if (disposed || !Number.isFinite(ratio) || ratio <= 0) return;
      binding.finish();
      viewport.zoom(viewport.state.zoom * ratio);
    },
    pan(dx: number, dy: number) {
      if (disposed) return;
      binding.finish();
      viewport.pan(dx, dy);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      observer.disconnect();
      binding.dispose();
      canvas.remove();
      if (style === null) canvas.removeAttribute('style');
      else canvas.setAttribute('style', style);
    },
  };
}
