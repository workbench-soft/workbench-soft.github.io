import { samePixels } from './pixel-blending.js';
import type { PointToolInput, PointToolPorts } from './point-tool-types.js';

export function runPointTool<L, S>(input: PointToolInput, ports: PointToolPorts<L, S>) {
  const { width, height } = input;
  const x = Math.floor(input.x),
    y = Math.floor(input.y);
  if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0 || x >= width || y >= height) return;
  if (input.tool === 'eyedropper') {
    const color = ports.sampledColor(ports.sample(x, y));
    if (color) {
      ports.setColor(color);
      ports.say('Sampled color ' + color + '.');
    } else ports.say('Transparent pixel. Choose a visible color.');
    return;
  }
  if (!ports.canEdit()) {
    ports.say('Select a visible, unlocked layer to edit.');
    return;
  }
  const pixels = ports.pixels();
  const settings = ports.settings();
  const patch = ports.fill(
    pixels,
    width,
    height,
    x,
    y,
    settings.tolerance,
    settings.contiguous,
    settings.color,
    settings.selection,
    settings.selection ? ports.selection(settings.selection) : null,
  );
  if (!patch || !settings.opacity) return;
  const original = ports.activeLayer();
  const before = ports.prepare();
  ports.clearText();
  ports.clearStroke();
  ports.draw(patch);
  ports.composite(original, settings.opacity, patch.bounds);
  ports.clearStroke();
  const previous = ports.originalPixels(original, patch.bounds);
  const current = ports.currentPixels(patch.bounds);
  if (samePixels(current, previous)) {
    ports.restoreLayer(original);
    ports.renderDocument(patch.bounds);
    ports.say('Fill did not change any pixels.');
    return;
  }
  ports.remember(before);
  ports.renderLayers();
  ports.say('Area filled.');
  ports.publish(before, patch.bounds);
}
