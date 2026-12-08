import { describe, expect, it } from 'vitest';
import { profileAcceptanceState } from './kinetic-profile-activation-gate.ts';

const expected = 'a'.repeat(40);
const run = {
  head_sha: expected,
  head_branch: 'main',
  event: 'push',
  status: 'completed',
  conclusion: 'success',
};
const state = (...workflow_runs: object[]) => profileAcceptanceState({ workflow_runs }, expected);

describe('Exact profile activation acceptance gate', () => {
  it('requires a completed successful main push for the exact source', () => {
    expect(state(run)).toBe('success');
    expect(state({ ...run, head_sha: 'b'.repeat(40) })).toBe('pending');
    expect(state({ ...run, head_branch: 'feature' })).toBe('pending');
    expect(state({ ...run, event: 'pull_request' })).toBe('pending');
    expect(state({ ...run, status: 'in_progress' })).toBe('pending');
    expect(state()).toBe('pending');
  });

  it('fails closed on unsuccessful latest matching run or malformed metadata', () => {
    expect(state({ ...run, conclusion: 'failure' }, run)).toBe('failure');
    expect(state({ ...run, conclusion: 'cancelled' })).toBe('failure');
    expect(() => profileAcceptanceState({}, expected)).toThrow('Invalid acceptance metadata');
  });
});
