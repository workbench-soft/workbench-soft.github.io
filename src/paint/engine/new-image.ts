import { canvasForm, requestEditorForm } from './editor-forms.js';

type Ports = {
  busy(): boolean;
  generation(): unknown;
  request(): Promise<{ width: string; height: string } | null>;
  maxPixels: number;
  confirmDiscard(message: string): Promise<boolean>;
  create(width: number, height: number, name: string): void;
  refreshRecent(): Promise<unknown>;
  say(message: string): void;
};

export async function createBlankImage(ports: Ports) {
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
  // The Recent view reports list errors independently of local durability.
  void ports.refreshRecent().catch(() => {});
}

export function requestBlankImage(target: EventTarget, maxPixels: number) {
  return requestEditorForm(target, canvasForm(maxPixels));
}
