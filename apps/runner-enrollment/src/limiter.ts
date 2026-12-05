import { fail, json } from './http.ts';
import type { Env, Storage } from './types.ts';
type Bucket = { remaining: number; updated: number; expiresAt: number };
export class EnrollmentLimiter {
  private readonly storage: Storage;
  private tail: Promise<unknown> = Promise.resolve();
  constructor(ctx: DurableObjectState) {
    this.storage = ctx.storage;
  }
  fetch(request: Request): Promise<Response> {
    const next = this.tail.then(() => this.consume(request));
    this.tail = next.catch(() => undefined);
    return next;
  }
  private async consume(request: Request) {
    const { capacity, period } = await request.json<{ capacity: number; period: number }>();
    const now = Date.now();
    const bucket = (await this.storage.get<Bucket>('bucket')) ?? { remaining: capacity, updated: now, expiresAt: 0 };
    bucket.remaining = Math.min(capacity, bucket.remaining + (Math.max(0, now - bucket.updated) * capacity) / period);
    bucket.updated = now;
    bucket.expiresAt = now + period * 2;
    const allowed = bucket.remaining >= 1;
    if (allowed) bucket.remaining--;
    await this.storage.put('bucket', bucket);
    await this.storage.setAlarm(bucket.expiresAt);
    return json({ allowed }, allowed ? 200 : 429);
  }
  alarm(): Promise<void> {
    const next = this.tail.then(async () => {
      const bucket = await this.storage.get<Bucket>('bucket');
      if (bucket && bucket.expiresAt > Date.now()) await this.storage.setAlarm(bucket.expiresAt);
      else await this.storage.deleteAll();
    });
    this.tail = next.catch(() => undefined);
    return next;
  }
}
export async function limit(env: Env, name: string, capacity: number, period = 60 * 60 * 1000) {
  const stub = env.LIMITS.get(env.LIMITS.idFromName(name));
  const response = await stub.fetch('https://limit.internal/', {
    method: 'POST',
    body: JSON.stringify({ capacity, period }),
  });
  if (!response.ok) fail(429, 'Too many enrollment attempts. Wait an hour before trying again.');
}
