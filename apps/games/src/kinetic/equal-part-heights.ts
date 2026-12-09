// The grouped library renders one grid per family, so grid rows can't equalize
// part buttons across families. This keeps every visible button at the height
// of the tallest one and recomputes when a family opens or the panel resizes.
const PROPERTY = '--part-block-size';

export function equalizePartHeights(root: HTMLElement) {
  root.style.removeProperty(PROPERTY);
  let tallest = 0;
  for (const part of root.querySelectorAll<HTMLElement>('.part-tile:not([hidden]) > .part'))
    tallest = Math.max(tallest, part.getBoundingClientRect().height);
  if (tallest > 0) root.style.setProperty(PROPERTY, tallest + 'px');
}

export function keepPartHeightsEqual(root: HTMLElement) {
  if (typeof ResizeObserver === 'undefined') return undefined;
  let frame = 0;
  const observer = new ResizeObserver(() => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => equalizePartHeights(root));
  });
  observer.observe(root);
  equalizePartHeights(root);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    root.style.removeProperty(PROPERTY);
  };
}
