import type * as Y from 'yjs';
import type { DocumentV2Capability, DocumentV2Edit, DocumentV2EditKind } from './document-v2-editor-types';
import { validateDocumentV2Edit } from './document-v2-stage-validate';
import { applyStagedDocumentV2 } from './document-v2-stage-apply';
import { stageDocumentV2Object } from './document-v2-stage-object';
import type { DocumentV2Layer, DocumentV2Result } from './document-v2-types';
import { validateDocumentV2Layer, validateDocumentV2Operation } from './document-v2-schema';
import { validateLayerId } from './layer-metadata';
import { v2Hash } from './document-v2-object';
import type { DocumentV2Snapshot } from './document-v2-read';

export async function stageDocumentV2Edit(
  edit: DocumentV2Edit,
  base: DocumentV2Snapshot,
  options: {
    kind: DocumentV2EditKind;
    author: string;
    revision: number | null;
    stage: DocumentV2Capability['stageAsset'];
    /** A V3 commit names its only result with the request ID. */
    resultId?: string;
  },
) {
  const { width, height } = base.header;
  const add: DocumentV2Layer[] = [],
    results: DocumentV2Result[] = [];
  const { remove, orders } = validateDocumentV2Edit(edit, base, options.kind);
  const pixels = (value: Uint8ClampedArray, w: number, h: number) => {
    if (!(value instanceof Uint8ClampedArray) || value.length !== w * h * 4)
      throw new TypeError('Shared result pixels have incorrect dimensions.');
  };
  const asset = async (bytes: Uint8Array | Uint8ClampedArray, width: number, height: number, kind: 'rgba' | 'mask') => {
    const digest = await options.stage({ kind, width, height, bytes });
    if (!v2Hash(digest)) throw new TypeError('Shared result was not stored immutably.');
    return digest;
  };
  for (const input of edit.add ?? []) {
    pixels(input.pixels, width, height);
    const { pixels: bytes, object, ...properties } = input;
    const checked = validateDocumentV2Layer({
      ...properties,
      asset: null,
      deleted: false,
      createdBy: options.author,
      object: null,
    });
    checked.object = await stageDocumentV2Object(object, options.stage);
    checked.asset = bytes.some((byte) => byte !== 0) ? await asset(bytes, width, height, 'rgba') : null;
    add.push(checked);
  }
  for (const input of edit.results ?? []) {
    const { w, h } = input.region;
    pixels(input.pixels, w, h);
    if (
      input.mask &&
      (!(input.mask instanceof Uint8Array) ||
        input.mask.length !== w * h ||
        input.mask.some((byte) => byte !== 0 && byte !== 255))
    )
      throw new TypeError('Shared result mask is not binary.');
    const operation: DocumentV2Result = {
      id: options.resultId ?? crypto.randomUUID(),
      author: options.author,
      epoch: base.epoch,
      layerId: validateLayerId(input.layerId),
      kind: 'result',
      asset: '0'.repeat(64),
      rect: { ...input.region },
      mask: null,
      object: null,
      basedOnRevision: options.revision!,
    };
    validateDocumentV2Operation(operation, base.header, base.epoch);
    operation.object = await stageDocumentV2Object(input.object, options.stage);
    operation.asset = await asset(input.pixels, w, h, 'rgba');
    operation.mask = input.mask ? await asset(input.mask, w, h, 'mask') : null;
    results.push(operation);
  }
  const apply = (doc: Y.Doc) => applyStagedDocumentV2(doc, { add, remove, results, orders });
  return { apply, changed: !!(add.length || remove.length || results.length || orders.length) };
}
