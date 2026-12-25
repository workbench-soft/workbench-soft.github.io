/** Runs in the page: the centre of a control, if it is on the visible screen and takes a touch there. */
export function reachable(selector: string) {
  const node = document.querySelector(selector);
  const view = window.visualViewport!;
  const box = node?.getBoundingClientRect();
  if (!node || !box?.width) return null;
  const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const top = document.elementFromPoint(point.x, point.y);
  const inside = point.y > view.offsetTop && point.y < view.offsetTop + view.height;
  return inside && top && node.contains(top) ? point : null;
}
