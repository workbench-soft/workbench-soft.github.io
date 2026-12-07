import type { ReplayRenderer } from './replay-renderer.ts';

export function observeReplayViewport(canvas: HTMLCanvasElement, renderer: Pick<ReplayRenderer, 'resize'>) {
  let active = true,
    width = 0,
    height = 0,
    ratio = 0;
  const resize = () => {
    if (!active || !canvas.isConnected) return;
    const rect = canvas.getBoundingClientRect(),
      nextWidth = Math.max(1, rect.width),
      nextHeight = Math.max(1, rect.height),
      nextRatio = Math.min(2, devicePixelRatio || 1);
    if (width === nextWidth && height === nextHeight && ratio === nextRatio) return;
    width = nextWidth;
    height = nextHeight;
    ratio = nextRatio;
    renderer.resize(width, height);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  return () => {
    active = false;
    observer.disconnect();
  };
}
