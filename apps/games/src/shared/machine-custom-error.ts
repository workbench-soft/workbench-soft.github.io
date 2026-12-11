// Custom-mission and community failures travel as `custom-error:<code>`; the UI maps each code
// to the person's language through `customErrorText`.
export const CUSTOM_ERROR_CODES = [
  'tooLarge',
  'file',
  'attemptMismatch',
  'savedAttempt',
  'response',
  'checker',
  'checkerFailed',
  'checkerTime',
  'timeout',
  'text',
  'source',
  'workshop',
  'settings',
  'payload',
  'placeOne',
  'buildArea',
  'buildPlace',
  'stock',
  'budgetCapacity',
  'stockCounts',
  'referenceBudget',
  'referenceStock',
  'duration',
  'nearby',
  'remixOwn',
  'budgetSpent',
  'part',
  'partStock',
  'plainText',
  'links',
  'reason',
  'saveKind',
  'saveLimit',
  'missionGone',
  'session',
  'busy',
  'down',
  'reviewChanged',
  'moderator',
  'notAccepted',
  'verifyOff',
  'verifyDown',
  'verifyLimit',
  'unsolved',
  'libraryGone',
  'shareGone',
  'denied',
  'revisionId',
  'shareCode',
  'shareMode',
] as const;
export type CustomErrorCode = (typeof CUSTOM_ERROR_CODES)[number];

export const CUSTOM_ERROR_PREFIX = 'custom-error:';

export function customError(code: CustomErrorCode, options?: ErrorOptions): Error {
  return Error(CUSTOM_ERROR_PREFIX + code, options);
}

/** The code inside a `custom-error:<code>` message, or undefined for other text. */
export function customErrorCode(message: string): CustomErrorCode | undefined {
  const code = message.startsWith(CUSTOM_ERROR_PREFIX) ? message.slice(CUSTOM_ERROR_PREFIX.length) : '';
  return (CUSTOM_ERROR_CODES as readonly string[]).includes(code) ? (code as CustomErrorCode) : undefined;
}
