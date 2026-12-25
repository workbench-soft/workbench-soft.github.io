import { createRasterSurface } from './raster-surface.js';

export type TextMetadata = {
  value: string;
  font: string;
  size: number;
  color: string;
  x: number;
  y: number;
  sx: number;
  sy: number;
  matrix?: [number, number, number, number];
  bold?: boolean;
  italic?: boolean;
};
type Ports = {
  busy(): boolean;
  canEdit(): boolean;
  currentText(): TextMetadata | null;
  layerRoom(): boolean;
  defaultText(): TextMetadata;
  generation(): unknown;
  activeId(): number;
  request(previous: TextMetadata): Promise<{ value: string; font: string; size: string } | null>;
  validText(metadata: TextMetadata): boolean;
  commit(metadata: TextMetadata, create: boolean): void;
  chooseTransform(): void;
  say(message: string): void;
};

// Raster gestures clear editable text only when a text object existed. Adding a
// null field to an ordinary raster layer would create unsynchronized metadata.
export function clearEditableText(layer: { text?: TextMetadata | null }, replace: (patch: { text: null }) => void) {
  if (layer.text) replace({ text: null });
}

export function renderTextSurface(
  metadata: TextMetadata,
  width: number,
  height: number,
  makeCanvas: () => HTMLCanvasElement,
  font: (metadata: TextMetadata) => string,
  rememberBounds: (canvas: HTMLCanvasElement, metadata: TextMetadata) => void,
) {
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

export async function editTextLayer(create: boolean, ports: Ports) {
  if (ports.busy() || (!create && (!ports.canEdit() || !ports.currentText()))) return;
  if (create && !ports.layerRoom()) return;
  const previous = create ? ports.defaultText() : ports.currentText();
  if (!previous) return;
  const generation = ports.generation();
  const targetId = ports.activeId();
  const fields = await ports.request(previous);
  if (!fields || ports.busy() || generation !== ports.generation() || ports.activeId() !== targetId) return;
  // A shared project can replace the surface while the form is open. The same text is still safe to edit.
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
