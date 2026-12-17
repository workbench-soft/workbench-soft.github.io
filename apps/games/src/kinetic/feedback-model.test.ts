import { describe, expect, it } from 'vitest';
import { changeFeedback, connectedFeedback, initialFeedback } from './feedback-model.ts';

describe('Workshop feedback', () => {
  it('classifies only successful connections as quiet header status', () => {
    expect(connectedFeedback('Connected')).toBe(true);
    expect(connectedFeedback('Reconnecting…')).toBe(false);
    expect(connectedFeedback('Membership unavailable')).toBe(false);
  });

  it('keeps independent notice and connection state', () => {
    const connected = changeFeedback(initialFeedback, 'status', 'Connected');
    const peers = changeFeedback(connected, 'people', '2 online');
    const next = changeFeedback(peers, 'notice', 'Connection cancelled.');
    expect(next).toEqual({ status: 'Connected', people: '2 online', notice: 'Connection cancelled.' });
    expect(changeFeedback(next, 'notice', next.notice)).toBe(next);
  });

  it('clears stale peer count when disconnected or denied', () => {
    const connected = { ...initialFeedback, status: 'Connected', people: '2 online' };
    expect(changeFeedback(connected, 'status', 'Reconnecting…').people).toBe('— online');
    expect(changeFeedback(connected, 'status', 'Membership unavailable').people).toBe('— online');
    expect(connected.people).toBe('2 online');
  });
});
