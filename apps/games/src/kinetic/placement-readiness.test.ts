import { afterEach, describe, expect, it, vi } from 'vitest';
import * as guard from './scene-edit-guard.ts';
import { placementEditReason } from './placement-readiness.ts';
import { placementState } from './placement-test-support.ts';

describe('Placement edit readiness', () => {
  afterEach(() => vi.restoreAllMocks());

  it.each(['saved', 'conflict', 'rejected'] as const)('allows an idle durable room in %s', (status) => {
    expect(placementEditReason(placementState(), status)).toBe('');
  });
  it.each(['loading', 'saving', 'waiting', 'error'] as const)('explains unavailable storage in %s', (status) => {
    expect(placementEditReason(placementState(), status)).not.toBe('');
  });
  it.each(['running', 'paused', 'victory', 'timeout'] as const)('blocks %s until Reset', (phase) => {
    const s = placementState();
    s.phase = phase;
    expect(placementEditReason(s, 'saved')).toContain('Reset');
  });
  it('requires a connected editor and the durable protocol', () => {
    const s = placementState();
    s.connected = false;
    expect(placementEditReason(s, 'saved')).toContain('Reconnect');
    s.connected = true;
    s.member = undefined;
    expect(placementEditReason(s, 'saved')).toContain('membership');
    s.member = { participantId: 'viewer', role: 'viewer' };
    expect(placementEditReason(s, 'saved')).toContain('View-only');
    s.member.role = 'editor';
    s.revision = undefined;
    expect(placementEditReason(s, 'saved')).toContain('unavailable');
  });
  it('gives one reason while a local project saves, also when the scene is held back', () => {
    const s = placementState();
    s.localSend = () => true;
    vi.spyOn(guard, 'canEditScene').mockReturnValue(false);
    expect(placementEditReason(s, 'local-saving')).toContain('finish saving');
    expect(placementEditReason(s, 'local-saved')).toContain('pending simulation');
  });
  it('supports saved local projects without a room actor while blocking local save and recovery errors', () => {
    const s = placementState();
    s.localSend = () => true;
    s.member = undefined;
    s.revision = undefined;
    expect(placementEditReason(s, 'local-saved')).toBe('');
    expect(placementEditReason(s, 'local-conflict-saved')).toBe('');
    expect(placementEditReason(s, 'local-saving')).toContain('finish saving');
    expect(placementEditReason(s, 'local-unavailable')).toContain('Recover');
  });
});
