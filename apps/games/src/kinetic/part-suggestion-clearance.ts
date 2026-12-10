const PROPERTY = '--part-suggestion-clearance';
const watched = new WeakSet<HTMLElement>();

// The suggestion rail overlays the canvas instead of shrinking it, so showing or
// hiding it never moves the camera or cancels a gesture. The workbench controls
// rise above the rail by its measured height.
export function keepSuggestionClearance(rail: HTMLElement) {
  const layout = rail.parentElement;
  if (!layout || watched.has(rail) || typeof ResizeObserver === 'undefined') return;
  watched.add(rail);
  const update = () => layout.style.setProperty(PROPERTY, rail.offsetHeight + 'px');
  new ResizeObserver(update).observe(rail);
  update();
}
