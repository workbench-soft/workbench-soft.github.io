export type FixtureBox = { x: number; y: number; w: number; h: number; angle: number };

export function fixtureBounds(box: FixtureBox) {
  const cos = Math.abs(Math.cos(box.angle));
  const sin = Math.abs(Math.sin(box.angle));
  return { x: (box.w * cos + box.h * sin) / 2, y: (box.w * sin + box.h * cos) / 2 };
}

export function compoundDimensions(boxes: readonly FixtureBox[]) {
  return {
    w: 2 * Math.max(...boxes.map((box) => Math.abs(box.x) + fixtureBounds(box).x)),
    h: 2 * Math.max(...boxes.map((box) => Math.abs(box.y) + fixtureBounds(box).y)),
  };
}

export function fixtureSegment(x1: number, y1: number, x2: number, y2: number, thickness: number): FixtureBox {
  return {
    x: (x1 + x2) / 2,
    y: (y1 + y2) / 2,
    w: Math.hypot(x2 - x1, y2 - y1) + thickness / 2,
    h: thickness,
    angle: Math.atan2(y2 - y1, x2 - x1),
  };
}
