/** The center of the visible part of a control, in WebDriver viewport coordinates. */
export function tapPoint(node) {
  node.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  const { left, top, right, bottom } = node.getBoundingClientRect();
  const x = Math.floor((Math.max(0, left) + Math.min(innerWidth, right)) / 2);
  const y = Math.floor((Math.max(0, top) + Math.min(innerHeight, bottom)) / 2);
  if (!node.contains(document.elementFromPoint(x, y))) throw new Error('The touch target is covered');
  return [x, y];
}
