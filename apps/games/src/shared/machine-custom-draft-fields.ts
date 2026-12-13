import type { Authored } from './machine-puzzle-builder.ts';
import { customRevealField, type RevealField } from './machine-custom-reveal.ts';
import { customLineageField, type LineageField } from './machine-custom-lineage.ts';

// Optional draft fields: absent ones leave the draft and its revision ID unchanged.
export type DraftFields = RevealField & LineageField;
export type AuthoredFields = Authored & DraftFields;

export const draftFields = (options: DraftFields & { hint: string }): DraftFields => ({
  ...customRevealField(options.reveal, options.hint),
  ...customLineageField(options.previousRevisionId),
});

// Copies the fields from an untrusted draft record; re-creating the draft validates them.
export const draftFieldsFrom = (value: Record<string, unknown>) =>
  ({
    ...(value.reveal === undefined ? {} : { reveal: value.reveal }),
    ...(value.previousRevisionId === undefined ? {} : { previousRevisionId: value.previousRevisionId }),
  }) as DraftFields;
