// Why the server refused a mode command or an edit. The client translates each code.
export const NOTICE_CODES = [
  'host-only',
  'not-player',
  'not-ready',
  'phase',
  'role-mechanic',
  'role-electrician',
  'role-operator',
  'role-taken',
  'not-your-turn',
  'stale-turn',
  'run-policy',
  'competition-locked',
  'history-blocked',
  'queued',
  'invalid',
] as const;
export type ModeNoticeCode = (typeof NOTICE_CODES)[number];
export type ModeNotice = { t: 'mode-notice'; code: ModeNoticeCode };

export const isModeNoticeCode = (value: unknown): value is ModeNoticeCode =>
  NOTICE_CODES.includes(value as ModeNoticeCode);
