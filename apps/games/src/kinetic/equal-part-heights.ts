// The grouped library renders one grid per family, so grid rows can't equalize
// part buttons across families. This keeps every visible button at the height
// of the tallest one and recomputes when a family opens or the panel resizes.
const PROPERTY = '--part-block-size';

export function equalizePartHeights(root: HTMLElement) {
  const previous = root.style.getPropertyValue(PROPERTY);
  // Measuring natural heights briefly shortens the list. Scroll anchoring and
  // clamping would move the scroller then, so its offset is put back below.
  const scroller = root.closest<HTMLElement>('.panel-body');
  const offset = scroller?.scrollTop ?? 0;
  root.style.removeProperty(PROPERTY);
  let tallest = 0;
  let visible = 0;
  for (const part of root.querySelectorAll<HTMLElement>('.part-tile:not([hidden]) > .part')) {
    visible += 1;
    tallest = Math.max(tallest, part.getBoundingClientRect().height);
  }
  // A closed panel has no layout. Keeping the last size lets the panel reopen
  // at the same height, so the browser restores its scroll position exactly.
  const size = tallest > 0 ? tallest + 'px' : visible ? previous : '';
  if (size) root.style.setProperty(PROPERTY, size);
  if (scroller && scroller.scrollTop !== offset) scroller.scrollTop = offset;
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
