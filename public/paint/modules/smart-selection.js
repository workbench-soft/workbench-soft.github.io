// Generated from src/paint/engine/smart-selection.ts. Do not edit directly.
export function selectSmartPoint(point, mode, ports) {
  const { width, height } = ports.size();
  if (
    !Number.isFinite(point.x) ||
    !Number.isFinite(point.y) ||
    point.x < 0 ||
    point.y < 0 ||
    point.x >= width ||
    point.y >= height
  ) {
    ports.say('Choose coordinates inside the image.');
    return;
  }
  if (mode === 'replace' && ports.selectExisting(point)) return;
  if (!ports.editable()) {
    ports.say('Select a visible, unlocked layer first.');
    return;
  }
  ports.target({ x: Math.floor(point.x), y: Math.floor(point.y) });
  const radius = ports.feather();
  ports.recognize(point, width, height, ports.method(), (coverage, pw, ph, fallback) => {
    ports.apply(coverage, pw, ph, width, height, mode, radius);
    const selected = ports.selected();
    ports.refinable(selected && mode === 'replace' && radius === 0);
    if (!selected) {
      ports.say('No pixels selected.');
      return;
    }
    const next = ports.move() ? 'Move active; drag to move it.' : 'Press V or hold Alt and drag it.';
    ports.say((fallback ? 'Object selected using fast recognition. AI unavailable. ' : 'Object selected. ') + next);
  });
}
