type Point = { x: number; y: number };

// Self-contained browser predicate: Playwright serializes this function.
export function clearDropPoint(points: Point[]) {
  const margin = [-3, 0, 3];
  return points.find(({ x, y }) => {
    const onBoard = (dx: number, dy: number) => document.elementFromPoint(x + dx, y + dy)?.id === 'board';
    return margin.every((dx) => margin.every((dy) => onBoard(dx, dy)));
  });
}
