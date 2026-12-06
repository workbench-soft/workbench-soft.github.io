type Bounds = { x: number; y: number; w: number; h: number };

export function transformFramePresentation(
  bounds: Bounds | null | undefined,
  picked: boolean,
  tool: string,
  navigating: boolean,
  zoom: number,
  width: number,
  height: number,
  angle: number,
) {
  const offCanvas = Boolean(
    bounds && (bounds.x + bounds.w <= 0 || bounds.y + bounds.h <= 0 || bounds.x >= width || bounds.y >= height),
  );
  const hidden = (!picked && tool !== 'transform') || !bounds || navigating;
  if (hidden || !bounds) return { hidden, offCanvas, style: null };
  return {
    hidden,
    offCanvas,
    style: {
      left: bounds.x * zoom + 'px',
      top: bounds.y * zoom + 'px',
      width: bounds.w * zoom + 'px',
      height: bounds.h * zoom + 'px',
      transform: 'rotate(' + angle + 'rad)',
    },
  };
}
