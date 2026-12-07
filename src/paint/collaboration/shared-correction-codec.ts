import { correctionRecords } from '../engine/color-correction-stack-ops';
import { validateLayerCorrection } from '../engine/color-correction-layer';
import { validateCompositionStack } from '../engine/color-correction-composition-stack';
import type { LayerColorCorrection } from '../engine/color-correction-layer';
import { validateCorrectionRecord } from '../engine/color-correction-stack';
import type { CorrectionStack } from '../engine/color-correction-stack';
import { validateDocumentV2Header } from './document-v2-schema';
import type { DocumentV2AssetRef } from './document-v2-types';
import { restoreCorrectionMaskAsset, stageCorrectionMaskAsset } from './shared-correction-mask';
import { validateSharedCorrectionStack } from './shared-correction-stack';
import type { CorrectionTarget, SharedCorrectionRecord } from './shared-correction-stack';

type Size = { width: number; height: number };
type StagedMask = Awaited<ReturnType<typeof stageCorrectionMaskAsset>>;
type Stage = (asset: StagedMask) => Promise<void>;
type Read = (asset: string, geometry: DocumentV2AssetRef) => Promise<Uint8Array>;

// The port must stage locally, under the caller's existing revision/consent
// transaction. No network or room mutation is performed here.
export async function stageSharedCorrections(
  value: LayerColorCorrection,
  size: Size,
  target: CorrectionTarget,
  stage: Stage,
  assertCurrent: () => void,
) {
  assertCurrent();
  validateDocumentV2Header({ version: 1, width: size.width, height: size.height });
  if (target !== 'layer' && target !== 'composition') throw new TypeError('Invalid correction target.');
  const local = target === 'composition' ? validateCompositionStack(value, size) : validateLayerCorrection(value, size);
  const originals = Array.from(correctionRecords(local), (record) => validateCorrectionRecord(record, size));
  const records: SharedCorrectionRecord[] = [];
  const staged = new Set<string>();
  for (const record of originals) {
    const { mask, ...base } = record;
    if (!mask) records.push(base);
    else {
      const asset = await stageCorrectionMaskAsset(mask, size);
      assertCurrent();
      if (!staged.has(asset.ref.asset)) {
        await stage(asset);
        assertCurrent();
        staged.add(asset.ref.asset);
      }
      records.push({ ...base, mask: asset.ref });
    }
  }
  assertCurrent();
  return validateSharedCorrectionStack({ version: 3, records }, size, target);
}

export function sharedCorrectionAssets(value: unknown, size: Size, target: CorrectionTarget) {
  const stack = validateSharedCorrectionStack(value, size, target);
  const assets = new Map<string, DocumentV2AssetRef>();
  for (const { mask } of stack.records) {
    if (!mask) continue;
    const previous = assets.get(mask.asset);
    if (previous && (previous.width !== mask.width || previous.height !== mask.height))
      throw new TypeError('Conflicting correction asset geometry.');
    assets.set(mask.asset, { kind: 'rgba', width: mask.width, height: mask.height });
  }
  return { stack, assets };
}

// Full stack admission and geometry checks precede asset I/O. Every asset is
// verified before returning a new ordinary local stack for the renderer.
export async function restoreSharedCorrections(
  value: unknown,
  size: Size,
  target: CorrectionTarget,
  read: Read,
  assertCurrent: () => void,
): Promise<CorrectionStack> {
  assertCurrent();
  const { stack, assets } = sharedCorrectionAssets(value, size, target);
  const records: CorrectionStack['records'] = [];
  for (const record of stack.records) {
    const { mask, ...base } = record;
    if (!mask) records.push(base);
    else {
      const bytes = await read(mask.asset, assets.get(mask.asset)!);
      assertCurrent();
      records.push({ ...base, mask: await restoreCorrectionMaskAsset(mask, size, bytes) });
      assertCurrent();
    }
  }
  assertCurrent();
  return { version: 3, records };
}
