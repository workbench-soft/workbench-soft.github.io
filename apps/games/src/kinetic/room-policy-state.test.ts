import { describe, expect, it } from 'vitest';
import type { EditorState } from './state.ts';
import { noticeDenial, policyBlock, policyPermits, rememberPolicy, roomPolicy } from './room-policy-state.ts';
import { defaultPolicy } from '../shared/machine-room-policy.ts';
import { roomPolicyCopy } from './room-policy-copy.ts';
import { roomPolicyDenialCopy } from './room-policy-denial-copy.ts';

const room = (role: 'owner' | 'editor' | 'viewer') =>
  ({ member: { participantId: crypto.randomUUID(), role } }) as unknown as EditorState;
const LANGS = ['en', 'ru', 'de', 'fr', 'es', 'zh', 'ja', 'ko', 'nb'];

describe('Kinetic client room policy', () => {
  it('reads a missing or malformed snapshot policy as free co-op for all editors', () => {
    const s = room('editor');
    rememberPolicy(s, undefined);
    expect(roomPolicy(s)).toEqual(defaultPolicy());
    rememberPolicy(s, { v: 9 });
    expect(policyPermits(s, 'run')).toBe(true);
  });

  it('disables owner-only areas for editors with a reason and keeps them for the owner', () => {
    const policy = { ...defaultPolicy(), rev: 2, run: 'owner', mission: 'owner' };
    const editor = room('editor'),
      owner = room('owner'),
      viewer = room('viewer');
    for (const s of [editor, owner, viewer]) rememberPolicy(s, policy);
    expect(policyBlock(editor, 'run')).toBe(roomPolicyDenialCopy().deny.run);
    expect(policyBlock(editor, 'mission')).toBe(roomPolicyDenialCopy().deny.mission);
    expect(policyBlock(editor, 'reset')).toBeUndefined();
    expect(policyBlock(owner, 'run')).toBeUndefined();
    // Viewers keep their existing read-only explanation, not an owner-policy one.
    expect(policyBlock(viewer, 'run')).toBeUndefined();
    expect(policyPermits(viewer, 'reset')).toBe(false);
  });

  it('consumes policy results and denial details without settling edits itself', () => {
    expect(noticeDenial({ t: 'policy-ack' })).toBe(true);
    expect(noticeDenial({ t: 'policy-denied', detail: 'forbidden' })).toBe(true);
    expect(noticeDenial({ t: 'edit-reject', reason: 'invalid', detail: 'round' })).toBe(true);
    expect(noticeDenial({ t: 'edit-reject', reason: 'conflict' })).toBe(false);
  });

  it('ships every room rule string in all nine languages', () => {
    for (const lang of LANGS) {
      const copy = roomPolicyCopy(lang),
        denial = roomPolicyDenialCopy(lang);
      expect(copy.lang).toBe(lang);
      const strings: string[] = [copy.title, copy.failed, ...Object.values(copy.areas), ...Object.values(copy.scopes)];
      strings.push(denial.denied, denial.round, ...Object.values(denial.deny));
      expect(strings.every((text) => text.trim().length > 1)).toBe(true);
    }
    expect(new Set(LANGS.map((lang) => roomPolicyCopy(lang).title)).size).toBe(LANGS.length);
  });
});
