// Generated from src/paint/engine/new-image.ts. Do not edit directly.
import { canvasForm, requestEditorForm } from './editor-forms.js';
export async function createBlankImage(ports) {
  if (ports.busy()) return;
  const generation = ports.generation();
  const current = () => generation === ports.generation() && !ports.busy();
  const fields = await ports.request();
  if (!fields || !current()) return;
  const width = Number(fields.width),
    height = Number(fields.height);
  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width < 1 ||
    height < 1 ||
    width * height > ports.maxPixels ||
    width > 8192 ||
    height > 8192
  ) {
    ports.say('Enter a valid size, up to 8 megapixels.');
    return;
  }
  if (!(await ports.confirmDiscard('Create a blank image? Unsaved changes will be lost.'))) return;
  if (!current()) return;
  ports.create(width, height, 'Untitled ' + width + ' × ' + height);
  void ports.refreshRecent().catch(() => {});
}
export function requestBlankImage(target, maxPixels) {
  return requestEditorForm(target, canvasForm(maxPixels));
}
