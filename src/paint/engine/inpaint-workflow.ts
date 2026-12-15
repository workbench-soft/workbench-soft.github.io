import { createInpaintRequest, assertInpaintTarget } from './inpaint-transaction.js';
import { samePixels } from './pixel-blending.js';
import { prepareInpaintRegion, renderInpaintPatch } from './inpaint-region.js';
import type { generateInpaintRegion } from './inpaint-generation.js';
import type { InpaintGenerationPorts } from './inpaint-generation-types.js';
type Options = {
  mode: string;
  prompt: string;
  blend: string;
  disabled: boolean;
  geminiAvailable: boolean;
  local: boolean;
};
type ProjectDocument<L> = { activeId: number; layers: readonly L[]; width: number; height: number };
type Snapshot<S> = {
  state: S;
  pixels: ImageData;
  selection: ImageData;
  source: CanvasImageSource;
  mask: CanvasImageSource;
  coverage: Uint8ClampedArray;
};
export type InpaintReview = {
  original: ImageData;
  result: ImageData;
  bounds: { left: number; top: number; width: number; height: number };
  signal: AbortSignal;
  ownerDocument: Document;
};
type Ports<L, S extends ProjectDocument<L>> = {
  busy(): boolean;
  ownerDocument: Document;
  hasSelection(): boolean;
  request: Parameters<typeof createInpaintRequest>[0];
  status(message: string): void;
  settle(): void;
  snapshot(): Snapshot<S>;
  target(): Parameters<typeof assertInpaintTarget<L>>[1];
  context(): CanvasRenderingContext2D;
  generate: typeof generateInpaintRegion;
  generation: Omit<InpaintGenerationPorts, 'current' | 'status'>;
  commit(state: S, pixels: ImageData, bounds: { left: number; top: number }): void;
  review(input: InpaintReview): Promise<boolean>;
  complete(gemini: boolean): void;
};

export async function runInpaint<L, S extends ProjectDocument<L>>(options: Options, ports: Ports<L, S>) {
  if (ports.busy() || options.disabled) return;
  if (!ports.hasSelection()) {
    ports.status('Paint a mask first.');
    return;
  }
  const gemini = options.mode === 'gemini';
  const texture = options.mode === 'texture';
  const prompt = options.prompt.trim();
  if (gemini && (!prompt || !options.geminiAvailable || !options.local)) return;
  const request = createInpaintRequest(ports.request);
  ports.request.busy(true);
  ports.status('Preparing selected region…');
  try {
    ports.settle();
    const before = ports.snapshot();
    const region = prepareInpaintRegion(
      before.source,
      before.mask,
      before.selection,
      texture,
      gemini,
      ports.generation.makeCanvas,
    );
    const generated = await ports.generate(
      region,
      { gemini, texture, prompt, blend: options.blend, signal: request.signal },
      { ...ports.generation, current: request.current, status: ports.status },
    );
    if (!generated || !request.current()) return;
    assertInpaintTarget(
      { ...before.state, pixels: before.pixels.data, selection: before.selection.data },
      ports.target(),
      samePixels,
    );
    const patch = renderInpaintPatch(region, generated, before.coverage, ports.context(), ports.generation.makeCanvas);
    const accepted = await ports.review({
      original: before.pixels,
      result: patch,
      bounds: region.bounds,
      signal: request.signal,
      ownerDocument: ports.ownerDocument,
    });
    if (!accepted || !request.current()) return;
    assertInpaintTarget(
      { ...before.state, pixels: before.pixels.data, selection: before.selection.data },
      ports.target(),
      samePixels,
    );
    ports.commit(before.state, patch, region.bounds);
    ports.complete(gemini);
  } catch (error) {
    request.fail(error);
  } finally {
    request.finish();
  }
}
