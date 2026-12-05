import { validExportSize } from './export-image.js';

type Layer = { id: number; canvas: HTMLCanvasElement };
type Replacement<L> = { width: number; height: number; layers: L[]; activeId: number; revision: symbol };
type Ports<S, L> = {
  blocked(): boolean;
  result(): HTMLCanvasElement | null;
  maxPixels: number;
  confirm(message: string): boolean;
  snapshot(): S;
  newLayer(name: string, width: number, height: number): L;
  restore(state: Replacement<L>): void;
  remember(before: S): void;
  close(): void;
  say(message: string): void;
  status(message: string): void;
};

export function applyUpscaleResult<S, L extends Layer>(ports: Ports<S, L>) {
  if (ports.blocked()) return;
  const canvas = ports.result();
  if (!canvas || !validExportSize(canvas.width, canvas.height, ports.maxPixels)) return;
  if (!ports.confirm('Replace layers with the upscaled image? You can undo this action.')) return;
  if (ports.result() !== canvas) return;
  const before = ports.snapshot();
  let item: L;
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
