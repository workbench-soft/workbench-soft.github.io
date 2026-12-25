export type Point = { x: number; y: number };
type Key = Pick<KeyboardEvent, 'key' | 'shiftKey'>;
type Size = { width: number; height: number };
type Rect = { left: number; top: number; right: number; bottom: number };

const directions: Record<string, readonly [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/** Smart select steps the same way: 12 screen pixels, or one image pixel with Shift. */
export function stepTarget(point: Point, { key, shiftKey }: Key, zoom: number, size: Size) {
  const [dx, dy] = directions[key];
  const step = shiftKey ? 1 : Math.max(1, Math.round(12 / zoom));
  return {
    x: Math.max(0, Math.min(size.width - 1, point.x + dx * step)),
    y: Math.max(0, Math.min(size.height - 1, point.y + dy * step)),
  };
}

export const isArrow = (key: string) => Object.hasOwn(directions, key);

/** How far the view pans to bring a point that left it back to the center. */
export function panIntoView(point: Point, view: Rect, margin = 16): Point | null {
  const inside =
    point.x >= view.left + margin &&
    point.x <= view.right - margin &&
    point.y >= view.top + margin &&
    point.y <= view.bottom - margin;
  return inside ? null : { x: (view.left + view.right) / 2 - point.x, y: (view.top + view.bottom) / 2 - point.y };
}

/** The image pixel in the middle of the visible canvas. */
export function centerTarget(view: Rect, stage: Rect, size: Size): Point {
  const zoom = (stage.right - stage.left) / size.width;
  const inside = (value: number, limit: number) => Math.max(0, Math.min(limit - 1, Math.round(value / zoom)));
  return {
    x: inside((view.left + view.right) / 2 - stage.left, size.width),
    y: inside((view.top + view.bottom) / 2 - stage.top, size.height),
  };
}

/** The screen point of an image pixel. A hundredth keeps rounding from picking the pixel before. */
export function screenPoint(point: Point, stage: Rect, size: Size): Point {
  return {
    x: stage.left + ((point.x + 0.01) / size.width) * (stage.right - stage.left),
    y: stage.top + ((point.y + 0.01) / size.height) * (stage.bottom - stage.top),
  };
}
