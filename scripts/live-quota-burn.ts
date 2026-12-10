// The hourly alert at 70,000 rows can come too late after an early burst.
// This projects today's Durable Object writes to 00:00 UTC from the rate so far.
export const dailyRowLimit = 100_000;
export const minBurnElapsedMs = 2 * 60 * 60 * 1000;
export const minBurnRows = 10_000;
const dayMs = 24 * 60 * 60 * 1000;

export function projectDailyRows(rows: number | null, now: number, limit = dailyRowLimit) {
  const elapsed = now % dayMs;
  if (rows === null || elapsed < minBurnElapsedMs || rows < minBurnRows) return { projected: null, burning: false };
  const projected = Math.round((rows * dayMs) / elapsed);
  return { projected, burning: projected >= limit };
}
