import { defaultAdvancedCorrection } from '../engine/color-correction-recipe';
import type { DocumentV2AssetRef, DocumentV2Layer } from './document-v2-types';
import type { SharedCorrectionBase, SharedCorrectionDocument } from './shared-correction-document';
import type { SharedCorrectionStack } from './shared-correction-stack';

export const first = '1'.repeat(32);
export const second = '2'.repeat(32);
export const removed = '3'.repeat(32);
export const maskAsset = 'a'.repeat(64);
const author = '00000000-0000-4000-8000-000000000001';

export function room(): SharedCorrectionBase {
  const layers: DocumentV2Layer[] = [first, second, removed].map((id, order) => ({
    id,
    name: 'Layer ' + order,
    visible: true,
    locked: false,
    opacity: 1,
    blend: 'source-over' as const,
    asset: null,
    order,
    deleted: id === removed,
    createdBy: author,
    object: null,
  }));
  return {
    epoch: 2,
    header: { version: 1, width: 8, height: 6 },
    layers,
    assets: new Map<string, DocumentV2AssetRef>(),
  };
}

export function correction(masked = false): SharedCorrectionStack {
  const recipe = defaultAdvancedCorrection();
  recipe.values.exposure = 1;
  return {
    version: 3,
    records: [
      {
        id: '4'.repeat(32),
        recipe,
        enabled: true,
        ...(masked
          ? { mask: { format: 'alpha8-rgba-v1' as const, asset: maskAsset, x: 0, y: 0, width: 2, height: 2 } }
          : {}),
      },
    ],
  };
}

export function metadata(): SharedCorrectionDocument {
  return { version: 1, composition: null, layers: [] };
}
