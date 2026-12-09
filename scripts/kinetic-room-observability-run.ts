import { setTimeout as delay } from 'node:timers/promises';
import { probeRoomAdmission, queryRoomTelemetry } from './kinetic-room-observability.ts';
import { queryRoomQuotaUsage } from './kinetic-room-observability-quota.ts';
import { requireLiveRunner } from '../apps/games/scripts/kinetic-live-guard.ts';

requireLiveRunner();

async function main() {
  const from = Date.now() - 30000;
  const probe = await probeRoomAdmission();
  console.info('KINETIC_LIVE_ROOM_ADMISSION', JSON.stringify(probe));
  if (probe.status === 403) return;
  const { CLOUDFLARE_ACCOUNT_ID: account, CLOUDFLARE_API_TOKEN: token } = process.env;
  if (probe.roomFailure === 'quota' && account && token) {
    try {
      const usage = await queryRoomQuotaUsage(account, token);
      console.info('KINETIC_LIVE_ROOM_QUOTA_USAGE', JSON.stringify(usage));
    } catch {
      console.info('KINETIC_LIVE_ROOM_QUOTA_USAGE_UNAVAILABLE');
    }
  }
  if (probe.ray && account && token) {
    // Allow a bounded ingestion delay; do not query other users' traffic.
    for (let attempt = 0; attempt < 3; attempt++) {
      await delay(5000);
      const evidence = await queryRoomTelemetry(account, token, probe.ray, from, Date.now());
      console.info('KINETIC_LIVE_ROOM_TELEMETRY', JSON.stringify(evidence));
      if (evidence.status !== 200 || evidence.errors.length) break;
    }
  } else {
    console.info('KINETIC_LIVE_ROOM_TELEMETRY_UNAVAILABLE');
  }
  process.exitCode = 1;
}

try {
  await main();
} catch {
  // Exceptions from API clients may contain credential-bearing request data.
  console.error('Kinetic room diagnostic failed without a verified result.');
  process.exitCode = 1;
}
