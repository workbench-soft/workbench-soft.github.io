type Bucket = { last: number; tokens?: number };
const CAPACITY = 8;
const REFILL_MS = 35;

// Allow short UI command bursts while retaining the sustained per-peer edit limit.
export function consumeEdit(bucket: Bucket, now: number): boolean {
  const tokens = Math.min(CAPACITY, (bucket.tokens ?? CAPACITY) + Math.max(0, now - bucket.last) / REFILL_MS);
  if (tokens < 1) return false;
  bucket.tokens = tokens - 1;
  bucket.last = now;
  return true;
}
