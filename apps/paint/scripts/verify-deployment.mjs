import { setTimeout as delay } from 'node:timers/promises';
const expected = process.env.PAINT_EXPECTED_RELEASE;
if (!/^[a-f0-9]{40}$/.test(expected ?? '')) throw new Error('Expected Paint release SHA is missing.');
for (let attempt = 0; attempt < 12; attempt++) {
  try {
    const response = await fetch('https://paint-sync.workbench-soft.com/health', {
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
    const health = await response.json();
    if (response.ok && health.v === 1 && health.service === 'paint' && health.release === expected) {
      console.log('Published Paint service reports the exact checked release.');
      process.exit(0);
    }
  } catch {
    /* DNS and certificate provisioning may still be completing. */
  }
  await delay(2500);
}
throw new Error('The published Paint service does not report the checked release. Deployment is not verified.');
