import { setTimeout as delay } from 'node:timers/promises';

type RecordValue = Record<string, unknown>;
function record(value: unknown): RecordValue {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('Invalid acceptance metadata');
  return value as RecordValue;
}

export function profileAcceptanceState(value: unknown, expected: string) {
  const runs = record(value).workflow_runs;
  if (!Array.isArray(runs)) throw Error('Invalid acceptance metadata');
  const matches = (item: RecordValue) =>
    item.head_sha === expected && item.head_branch === 'main' && item.event === 'push';
  const run = runs.map(record).find(matches);
  if (!run || run.status !== 'completed') return 'pending';
  return run.conclusion === 'success' ? 'success' : 'failure';
}

async function waitForAcceptance(
  expected: string | undefined,
  token: string | undefined,
  scope: 'profile' | 'custom' | 'community',
) {
  if (!expected || !/^[a-f0-9]{40}$/.test(expected) || !token) throw Error('Activation acceptance credentials missing');
  const url = new URL(
    'https://api.github.com/repos/workbench-soft/workbench-soft.github.io/actions/workflows/kinetic-' +
      scope +
      '-acceptance.yml/runs',
  );
  url.searchParams.set('head_sha', expected);
  url.searchParams.set('event', 'push');
  url.searchParams.set('per_page', '10');
  const deadline = Date.now() + 300000;
  do {
    const response = await fetch(url, {
      headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' },
      redirect: 'error',
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw Error('Activation acceptance metadata unavailable');
    const state = profileAcceptanceState(await response.json(), expected);
    if (state === 'failure') throw Error('Exact ' + scope + ' acceptance failed');
    if (state === 'success') {
      console.info(
        'KINETIC_' + scope.toUpperCase() + '_ACTIVATION_GATE',
        JSON.stringify({ release: expected, isolatedAcceptance: true }),
      );
      return;
    }
    await delay(10000);
  } while (Date.now() < deadline);
  throw Error('Exact ' + scope + ' acceptance timed out');
}

export const waitForProfileAcceptance = (expected: string | undefined, token: string | undefined) =>
  waitForAcceptance(expected, token, 'profile');
export const waitForCustomAcceptance = (expected: string | undefined, token: string | undefined) =>
  waitForAcceptance(expected, token, 'custom');
export const waitForCommunityAcceptance = (expected: string | undefined, token: string | undefined) =>
  waitForAcceptance(expected, token, 'community');
