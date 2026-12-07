export const COMMUNITY_LIMIT = 64;

export const REPORT_REASONS = {
  'unsafe-text': 'Unsafe or abusive text',
  'personal-information': 'Personal information',
  'inappropriate-content': 'Inappropriate content',
  other: 'Other safety concern',
} as const;
export type ReportReason = keyof typeof REPORT_REASONS;

export function isReportReason(value: unknown): value is ReportReason {
  return typeof value === 'string' && Object.hasOwn(REPORT_REASONS, value);
}

export type ReportResult = 'recorded' | 'duplicate' | 'capacity' | 'unavailable';
export function isReportResult(value: unknown): value is ReportResult {
  return value === 'recorded' || value === 'duplicate' || value === 'capacity' || value === 'unavailable';
}
