import { isMissionRecord, matchesMissionValue } from './machine-custom-canonical.ts';
import { customMissionText } from './machine-custom-draft.ts';
import { LIMIT } from './machine.ts';
import { isCustomRevisionId } from './machine-custom-revision-id.ts';
import { customLineageField, type LineageField } from './machine-custom-lineage.ts';

export const CUSTOM_REVISION_LIMIT = 32;
export type CustomRevisionSummary = LineageField & {
  revisionId: string;
  title: string;
  description: string;
  budget: number;
};
export { isCustomRevisionId } from './machine-custom-revision-id.ts';

function decodeSummary(value: unknown): CustomRevisionSummary {
  if (
    !isMissionRecord(value) ||
    !isCustomRevisionId(value.revisionId) ||
    typeof value.title !== 'string' ||
    typeof value.description !== 'string' ||
    typeof value.budget !== 'number' ||
    !Number.isSafeInteger(value.budget) ||
    value.budget < 1 ||
    value.budget > LIMIT
  )
    throw Error('Invalid private mission summary.');
  const summary = {
    revisionId: value.revisionId,
    title: customMissionText(value.title, 80),
    description: customMissionText(value.description, 400),
    budget: value.budget,
    ...customLineageField(value.previousRevisionId),
  };
  if (!matchesMissionValue(value, summary)) throw Error('Invalid private mission summary.');
  return summary;
}

export function decodeCustomRevisionList(value: unknown): CustomRevisionSummary[] {
  if (!Array.isArray(value) || value.length > CUSTOM_REVISION_LIMIT) throw Error('Invalid private mission library.');
  const summaries = value.map(decodeSummary);
  if (new Set(summaries.map((item) => item.revisionId)).size !== summaries.length)
    throw Error('Duplicate private mission revision.');
  return summaries;
}
