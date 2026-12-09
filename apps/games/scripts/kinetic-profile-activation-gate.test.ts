import { afterEach, describe, expect, it, vi } from 'vitest';
import { profileAcceptanceState, waitForCommunityAcceptance } from './kinetic-profile-activation-gate.ts';

const expected = 'a'.repeat(40);
const run = {
  head_sha: expected,
  head_branch: 'main',
  event: 'push',
  status: 'completed',
  conclusion: 'success',
};
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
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

  it('waits for the exact community acceptance workflow run', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(Response.json({ workflow_runs: [run] }));
    vi.stubGlobal('fetch', fetcher);
    const log = vi.spyOn(console, 'info').mockImplementation(() => {});
    await waitForCommunityAcceptance(expected, 'token');
    const url = new URL(String(fetcher.mock.calls[0][0]));
    expect(url.pathname).toBe(
      '/repos/workbench-soft/workbench-soft.github.io/actions/workflows/kinetic-community-acceptance.yml/runs',
    );
    expect(url.searchParams.get('head_sha')).toBe(expected);
    expect(log.mock.calls[0][0]).toBe('KINETIC_COMMUNITY_ACTIVATION_GATE');
    await expect(waitForCommunityAcceptance(undefined, 'token')).rejects.toThrow('credentials missing');
  });
});
