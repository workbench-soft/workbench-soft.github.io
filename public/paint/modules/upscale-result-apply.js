// Generated from src/paint/engine/upscale-result-apply.ts. Do not edit directly.
import { validExportSize } from './export-image.js';
export function applyUpscaleResult(ports) {
  if (ports.blocked()) return;
  const canvas = ports.result();
  if (!canvas || !validExportSize(canvas.width, canvas.height, ports.maxPixels)) return;
  if (!ports.confirm('Replace layers with the upscaled image? You can undo this action.')) return;
  if (ports.result() !== canvas) return;
  const before = ports.snapshot();
  let item;
  try {
    item = ports.newLayer('Upscaled image', canvas.width, canvas.height);
    const context = item.canvas.getContext('2d');
    if (!context) throw new Error('Could not create a canvas for the upscaled image.');
    context.drawImage(canvas, 0, 0);
  } catch (error) {
    ports.status(error instanceof Error ? error.message : 'Could not open the upscaled image.');
    return;
  }
  ports.restore({
    width: canvas.width,
    height: canvas.height,
    layers: [item],
    activeId: item.id,
    revision: Symbol(),
  });
  ports.remember(before);
  ports.close();
  ports.say('Opened upscaled image. Save or export to keep it.');
}
