import { validateLayerObject, v2Hash } from './document-v2-object';
import type { DocumentV2Capability, DocumentV2ObjectInput } from './document-v2-editor-types';

export async function stageDocumentV2Object(
  value: DocumentV2ObjectInput | null,
  stage: DocumentV2Capability['stageAsset'],
) {
  if (!value?.originalRaster) return validateLayerObject(value);
  const { pixels, ...source } = value.originalRaster;
  const checked = validateLayerObject({ ...value, originalRaster: { ...source, asset: '0'.repeat(64) } })!;
  if (!(pixels instanceof Uint8ClampedArray) || pixels.length !== source.width * source.height * 4)
    throw new TypeError('Original raster pixels have incorrect dimensions.');
  const asset = await stage({ kind: 'rgba', width: source.width, height: source.height, bytes: pixels });
  if (!v2Hash(asset)) throw new TypeError('Original raster was not stored immutably.');
  checked.originalRaster!.asset = asset;
  return checked;
}
