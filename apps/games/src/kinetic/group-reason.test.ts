import { describe, expect, it } from 'vitest';
import { groupReasonText } from './group-reason.ts';

describe('group action reasons', () => {
  it('maps known shared English reasons to the person’s language', () => {
    const reason = 'The selection contains duplicate connections.';
    expect(groupReasonText(reason, -1, 'en')).toBe(reason);
    expect(groupReasonText(reason, -1, 'ru')).toBe('В выделении есть повторяющиеся связи.');
  });

  it('passes unknown text through unchanged', () => {
    expect(groupReasonText('Something new', -1, 'de')).toBe('Something new');
  });
});
