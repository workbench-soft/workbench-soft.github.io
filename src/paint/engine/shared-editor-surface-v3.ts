import type { SharedCanvasDocumentV3 } from '../collaboration/document-v3-projection';
import { validateCorrectionStack } from './color-correction-stack.js';
import { validateCompositionStack } from './color-correction-composition-stack.js';
import { prepareSharedSurface } from './shared-editor-surface.js';
import type { SharedObjectSurfacePorts } from './shared-object-surface.js';

// Explicit v3 entrypoint: do not let a legacy surface silently discard
// adjustment metadata. Validate recipes before allocating any canvases.
export function prepareSharedV3Surface<L extends { id: number; canvas: HTMLCanvasElement }>(
  document: SharedCanvasDocumentV3,
  newLayer: (name: string, width: number, height: number) => L,
  blends: ReadonlySet<string>,
  objects?: SharedObjectSurfacePorts,
) {
  if (document.documentVersion !== 3) throw new TypeError('Expected a v3 shared surface.');
  const compositionCorrection =
    document.compositionCorrection === undefined
      ? undefined
      : validateCompositionStack(document.compositionCorrection, document);
  const corrections = new Map(
    document.layers.map((layer) => [
      layer.id,
      layer.colorCorrection === undefined ? undefined : validateCorrectionStack(layer.colorCorrection, document),
    ]),
  );
  const prepared = prepareSharedSurface({ ...document, documentVersion: 2 }, newLayer, blends, objects);
  return {
    ...prepared,
    compositionCorrection,
    layers: prepared.layers.map((layer) => ({ ...layer, colorCorrection: corrections.get(layer.layerKey) })),
  };
}
