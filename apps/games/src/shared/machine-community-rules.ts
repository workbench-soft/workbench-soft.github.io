export const COMMUNITY_LIMIT = 64;

/** Report reason codes, in the order the report form lists them. Labels live in the UI catalogue. */
export const REPORT_REASONS = ['unsafe-text', 'personal-information', 'inappropriate-content', 'other'] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export function isReportReason(value: unknown): value is ReportReason {
  return (REPORT_REASONS as readonly unknown[]).includes(value);
}

export type ReportResult = 'recorded' | 'duplicate' | 'capacity' | 'unavailable';
export function isReportResult(value: unknown): value is ReportResult {
  return value === 'recorded' || value === 'duplicate' || value === 'capacity' || value === 'unavailable';
}

export const COMMUNITY_OWNER_LIMIT = 8;
export type CommunityState = 'pending' | 'approved' | 'flagged' | 'rejected' | 'withdrawn';

export function isCommunityState(value: unknown): value is CommunityState {
  return (
    value === 'pending' || value === 'approved' || value === 'flagged' || value === 'rejected' || value === 'withdrawn'
  );
}

export const COMMUNITY_REPORT_LIMIT = 16;
export type ReviewState = Extract<CommunityState, 'pending' | 'flagged'>;
export function isReviewState(value: unknown): value is ReviewState {
  return value === 'pending' || value === 'flagged';
}

export const COMMUNITY_TERMINAL_RETENTION_MS = 30 * 24 * 60 * 60 * 1000;

export function isTerminalCommunityState(value: CommunityState) {
  return value === 'rejected' || value === 'withdrawn';
}
