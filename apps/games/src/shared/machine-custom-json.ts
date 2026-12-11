import { customError } from './machine-custom-error.ts';

export const PRIVATE_MISSION_BYTES = 256 * 1024;

/** Reads a mission, challenge or attempt file: too large or not JSON fails with a code. */
export function parseCustomJson(raw: string): unknown {
  if (new TextEncoder().encode(raw).length > PRIVATE_MISSION_BYTES) throw customError('tooLarge');
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    throw customError('file');
  }
}
