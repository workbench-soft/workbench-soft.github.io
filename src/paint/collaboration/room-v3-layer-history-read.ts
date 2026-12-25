import { SharedRoomFailure } from './room-api';
import { correctionFields } from '../engine/color-correction-schema';
import { v2Uuid } from './document-v2-object';
import { layerFields, type LayerField } from './document-v3-layer-items';
import type { LayerValue } from './document-v3-layer-fields';
import {
  emptyLayerHistory,
  maxLayerHistorySteps,
  type LayerHistory,
  type LayerHistoryChange,
  type LayerHistoryHead,
} from './room-v3-layer-history-types';

const integer = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;
const token = (value: unknown): value is string => typeof value === 'string' && /^(\d{1,16}:\d{1,16})?$/.test(value);
const layerKey = (value: unknown): value is string => typeof value === 'string' && /^[a-f0-9]{32}$/.test(value);
const pixelToken = (value: unknown): value is string => value === '' || v2Uuid(value);
const isObject = (value: unknown): value is object => typeof value === 'object' && value !== null;
const scalar = (value: unknown): value is LayerValue => ['string', 'number', 'boolean'].includes(typeof value);

function requireStored(valid: boolean): asserts valid {
  if (!valid) throw new SharedRoomFailure('storage');
}

function readHead(raw: unknown): LayerHistoryHead {
  requireStored(correctionFields(raw, ['key', 'item', 'token']));
  const { key, item, token: state } = raw;
  const valid = typeof key === 'string' && key.endsWith('/result') ? pixelToken : token;
  requireStored(typeof key === 'string' && key.length < 64 && valid(item) && valid(state));
  return { key, item, token: state };
}

function readChange(raw: unknown): LayerHistoryChange {
  const fields = ['layerId', 'field', 'before', 'after', 'from', 'to'];
  requireStored(correctionFields(raw, isObject(raw) && 'peer' in raw ? [...fields, 'peer'] : fields));
  const { layerId, field, before, after, from, to, peer } = raw;
  requireStored(layerKey(layerId));
  requireStored(layerFields.includes(field as LayerField) && scalar(before) && scalar(after) && before !== after);
  requireStored(token(from) && token(to) && from !== to);
  requireStored(field === 'deleted' ? typeof peer === 'string' && peer.length < 80 : peer === undefined);
  const change = { layerId, field: field as LayerField, before, after, from, to };
  return peer === undefined ? change : { ...change, peer: peer as string };
}

function readResult(raw: unknown) {
  requireStored(correctionFields(raw, ['layerId', 'from']) && layerKey(raw.layerId) && pixelToken(raw.from));
  return { layerId: raw.layerId, from: raw.from };
}

export function readLayerHistory(raw: unknown, epoch: number): LayerHistory {
  if (raw === undefined) return emptyLayerHistory(epoch);
  requireStored(correctionFields(raw, ['version', 'epoch', 'revision', 'heads', 'steps']));
  requireStored(raw.version === 1 && integer(raw.epoch) && raw.epoch > 0 && integer(raw.revision));
  requireStored(Array.isArray(raw.heads) && Array.isArray(raw.steps) && raw.steps.length <= maxLayerHistorySteps);
  if (raw.epoch !== epoch) return emptyLayerHistory(epoch);
  const { revision } = raw;
  let previous = 0;
  const steps = raw.steps.map((step: unknown) => {
    const drawn = isObject(step) && 'result' in step;
    const fields = ['id', 'revision', 'changes', ...(drawn ? ['result'] : [])];
    const undone = correctionFields(step, [...fields, 'undoneAt']);
    requireStored(undone || correctionFields(step, fields));
    requireStored(v2Uuid(step.id) && integer(step.revision) && Array.isArray(step.changes));
    requireStored(drawn || step.changes.length > 0);
    requireStored(step.revision > previous && step.revision <= revision && step.changes.length <= 256);
    previous = step.revision;
    const value = {
      id: step.id,
      revision: step.revision,
      changes: step.changes.map(readChange),
      ...(drawn ? { result: readResult(step.result) } : {}),
    };
    if (!undone) return value;
    requireStored(integer(step.undoneAt) && step.undoneAt > step.revision && step.undoneAt <= revision);
    return { ...value, undoneAt: step.undoneAt };
  });
  return { version: 1, epoch, revision, heads: raw.heads.map(readHead), steps };
}
