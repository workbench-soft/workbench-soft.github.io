import { customError } from './machine-custom-error.ts';
// Existing v1 revisions used 900 ticks. Keep that as the default and hard cap.
export const CUSTOM_TICKS_PER_SECOND = 60;
export const CUSTOM_DRAFT_TICK_LIMIT = 900;

export function isCustomTickLimit(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= CUSTOM_TICKS_PER_SECOND &&
    value <= CUSTOM_DRAFT_TICK_LIMIT &&
    value % CUSTOM_TICKS_PER_SECOND === 0
  );
}

export function customTickLimit(value: unknown): number {
  if (value === undefined) return CUSTOM_DRAFT_TICK_LIMIT;
  if (!isCustomTickLimit(value)) throw customError('duration');
  return value;
}
