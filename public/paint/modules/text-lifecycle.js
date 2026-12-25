// Generated from src/paint/engine/text-lifecycle.ts. Do not edit directly.
import { createRasterSurface } from './raster-surface.js';
export function clearEditableText(layer, replace) {
  if (layer.text) replace({ text: null });
}
export function renderTextSurface(metadata, width, height, makeCanvas, font, rememberBounds) {
  const { canvas, context } = createRasterSurface(makeCanvas, width, height);
  context.translate(metadata.x, metadata.y);
  if (metadata.matrix) context.transform(...metadata.matrix, 0, 0);
  else context.scale(metadata.sx, metadata.sy);
  context.font = font(metadata);
  context.fillStyle = metadata.color;
  context.textBaseline = 'top';
  metadata.value.split('\n').forEach((line, i) => context.fillText(line, 0, i * metadata.size * 1.2));
  rememberBounds(canvas, metadata);
  return canvas;
}
export async function editTextLayer(create, ports) {
  if (ports.busy() || (!create && (!ports.canEdit() || !ports.currentText()))) return;
  if (create && !ports.layerRoom()) return;
  const previous = create ? ports.defaultText() : ports.currentText();
  if (!previous) return;
  const generation = ports.generation();
  const targetId = ports.activeId();
  const fields = await ports.request(previous);
  if (!fields || ports.busy() || generation !== ports.generation() || ports.activeId() !== targetId) return;
  const unchanged = () => JSON.stringify(ports.currentText()) === JSON.stringify(previous);
  if (create ? !ports.layerRoom() : !ports.canEdit() || !unchanged()) return;
  const { value, font } = fields;
  if (!value.trim()) return;
  const metadata = { ...previous, value, font: font.trim() || 'sans-serif', size: Number(fields.size) };
  if (!ports.validText(metadata)) {
    ports.say('Invalid text or font size.');
    return;
  }
  ports.commit(metadata, create);
  ports.chooseTransform();
  ports.say('Editable text layer. Use Edit text layer to change the wording or font.');
}
