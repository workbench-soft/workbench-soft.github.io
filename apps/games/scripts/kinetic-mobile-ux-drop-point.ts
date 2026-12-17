type Point = { x: number; y: number };

// Self-contained browser predicate: Playwright serializes this function.
export function clearDropPoint(points: Point[]) {
  const margin = [-3, 0, 3];
  return points.find(({ x, y }) => {
    const onBoard = (dx: number, dy: number) => document.elementFromPoint(x + dx, y + dy)?.id === 'board';
    return margin.every((dx) => margin.every((dy) => onBoard(dx, dy)));
  });
}

export function boardHit({ x, y }: Point) {
  const node = document.elementFromPoint(x, y);
  return {
    id: node?.id,
    bounds: node?.getBoundingClientRect().toJSON(),
    text: node?.textContent?.trim(),
  };
}

export function firstBoardPoint(points: Point[]) {
  return points.find(({ x, y }) => document.elementFromPoint(x, y)?.id === 'board');
}
