import { isCustomRevisionId } from './machine-custom-revision-id.ts';
import { objectiveError } from './machine-custom-goals.ts';

// A new version names the author's earlier revision; the server checks that the same profile owns it.
export type LineageField = { previousRevisionId?: string };

export function customLineageField(id: unknown): LineageField {
  if (id === undefined) return {};
  if (!isCustomRevisionId(id)) throw objectiveError('lineage');
  return { previousRevisionId: id };
}
