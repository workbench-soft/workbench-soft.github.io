import { setTimeout as delay } from 'node:timers/promises';

const isRelease = (value) => typeof value === 'string' && value.length === 40 && /^[a-f0-9]{40}$/.test(value);

async function probe(expected, request) {
  let response;
  try {
    response = await request('https://paint-sync.workbench-soft.com/health', {
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    return 'health request failed';
  }
  if (!response.ok) return `HTTP ${response.status}`;
  let health;
  try {
    health = await response.json();
  } catch {
    return 'invalid health JSON';
  }
  if (health?.v !== 1 || health.service !== 'paint') return 'invalid health schema';
  if (health.release === expected) return null;
  return `unexpected release ${isRelease(health.release) ? health.release : '(unrecognized)'}`;
}

export async function verifyPaintRelease({ expected, request = fetch, pause = delay, attempts = 24 }) {
  if (!isRelease(expected)) throw new Error('Expected Paint release SHA is missing.');
  const outcomes = new Set();
  for (let attempt = 0; attempt < attempts; attempt++) {
    const outcome = await probe(expected, request);
    if (outcome === null) return;
    outcomes.add(outcome);
    if (attempt + 1 < attempts) await pause(2500);
  }
  throw new Error(
    `Paint service deployment is not verified. Expected ${expected}; observed: ${[...outcomes].join(', ')}.`,
  );
}

if (import.meta.main) {
  await verifyPaintRelease({ expected: process.env.PAINT_EXPECTED_RELEASE });
  console.log('Published Paint service reports the exact checked release.');
}
