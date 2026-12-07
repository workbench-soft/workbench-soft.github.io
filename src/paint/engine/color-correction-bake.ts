import { prepareCorrectionDisplay } from './color-correction-layer-render.js';
import { prepareCompositionCorrection } from './color-correction-composition.js';
import type { CompositionCorrectionState } from './color-correction-composition-session.js';
import type { TextMetadata } from './text-lifecycle.js';
import type { BlendMode } from '../collaboration/layer-metadata.js';
import type { LayerColorCorrection } from './color-correction-layer.js';

type Layer = {
  id: number;
  layerKey: string;
  name: string;
  visible: boolean;
  locked: boolean;
  opacity: number;
  blend: BlendMode;
  canvas: HTMLCanvasElement;
  colorCorrection?: LayerColorCorrection;
  text?: TextMetadata | null;
};
type Snapshot = CompositionCorrectionState & { layers: Layer[]; activeId: number };
type Target = 'layer' | 'composition';

export function canBakeCorrection(before: Snapshot, target: Target) {
  if (target === 'composition')
    return (
      !!before.compositionCorrection &&
      before.layers.length > 0 &&
      before.layers.every((layer) => layer.visible && !layer.locked)
    );
  const layer = before.layers.find((item) => item.id === before.activeId);
  return !!layer?.colorCorrection && layer.visible && !layer.locked;
}

// Render from original pixels, never from an already-adjusted display.
export async function prepareCorrectionBake(
  before: Snapshot,
  target: Target,
  makeCanvas: () => HTMLCanvasElement,
  assertCurrent: () => void,
) {
  assertCurrent();
  if (!canBakeCorrection(before, target)) throw new Error('Correction baking is unavailable.');
  const active = before.layers.find((layer) => layer.id === before.activeId);
  if (!active) throw new Error('Correction target changed.');
  if (target === 'composition') {
    const canvas = await prepareCompositionCorrection(
      before.layers,
      before,
      before.compositionCorrection,
      makeCanvas,
      assertCurrent,
    );
    const layer: Layer = {
      id: active.id,
      layerKey: active.layerKey,
      name: 'Flattened composition',
      visible: true,
      locked: false,
      opacity: 1,
      blend: 'source-over',
      canvas,
    };
    return { next: { ...before, layers: [layer], compositionCorrection: undefined }, display: canvas };
  }
  // Normalize only the staging layer, keeping the document's actual blend and opacity.
  const canvas = await prepareCorrectionDisplay(
    [{ ...active, opacity: 1, blend: 'source-over' }],
    before,
    makeCanvas,
    assertCurrent,
  );
  try {
    const layers = before.layers.map((layer) =>
      layer.id === active.id ? { ...layer, canvas, colorCorrection: undefined, text: undefined } : layer,
    );
    const display = await prepareCompositionCorrection(
      layers,
      before,
      before.compositionCorrection,
      makeCanvas,
      assertCurrent,
    );
    return { next: { ...before, layers }, display };
  } catch (error) {
    canvas.width = canvas.height = 0;
    throw error;
  }
}
