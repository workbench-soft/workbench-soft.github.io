import { appendFileSync } from 'node:fs';
import { queryRoomQuotaUsage } from './kinetic-room-observability-quota.ts';
import { projectDailyRows } from './live-quota-burn.ts';

// Live tests share the account's 100,000 Durable Object rows a day with players.
// The daily sweep runs only while today's writes leave room for them.
export const maxRowsBeforeLiveTests = 50_000;

type Day = { date: string; rowsWritten: number | null };

export function liveTestsAllowed(days: Day[] | null, now: number, max = maxRowsBeforeLiveTests) {
  const today = new Date(now).toISOString().slice(0, 10);
  const rows = days?.find((day) => day.date === today)?.rowsWritten ?? null;
  return { today, rows, run: rows !== null && rows < max };
}

async function main() {
  const { CLOUDFLARE_ACCOUNT_ID: account = '', CLOUDFLARE_API_TOKEN: token = '', GITHUB_OUTPUT } = process.env;
  const max = Number(process.env.LIVE_QUOTA_MAX) || maxRowsBeforeLiveTests;
  const now = Date.now();
  let days: Day[] | null = null;
  try {
    days = (await queryRoomQuotaUsage(account, token, now)).days;
  } catch {
    // Exceptions from API clients may contain credential-bearing request data.
  }
  const result = liveTestsAllowed(days, now, max);
  const burn = projectDailyRows(result.rows, now);
  console.info('LIVE_QUOTA_GUARD', JSON.stringify({ ...result, max, ...burn }));
  if (!result.run)
    console.info('::warning::Live tests skipped: today has', result.rows ?? 'unknown', 'Durable Object rows written.');
  const outputs = `run=${result.run}\nrows=${result.rows ?? ''}\nprojected=${burn.projected ?? ''}\nburning=${burn.burning}\n`;
  if (GITHUB_OUTPUT) appendFileSync(GITHUB_OUTPUT, outputs);
}

if (import.meta.main) await main();
