import { groupReasonCopy } from './group-reason-copy.ts';
import { localRunIssue } from './terrain-reason.ts';

/**
 * Group action reasons arrive as English text from `src/shared`. Known ones map to the
 * catalogue; run issues go through the shared run issue mapper; other text passes through.
 */
export function groupReasonText(reason: string, level: number, locale?: string): string {
  const en = groupReasonCopy('en');
  const key = (Object.keys(en) as (keyof typeof en)[]).find((k) => k !== 'lang' && en[k] === reason);
  return key && key !== 'lang' ? groupReasonCopy(locale)[key] : (localRunIssue(reason, level, locale) ?? reason);
}
