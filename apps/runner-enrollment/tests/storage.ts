import { EnrollmentSession } from '../src/session.ts';
import { EnrollmentLimiter } from '../src/limiter.ts';
import type { Env } from '../src/types.ts';
export class MemoryStorage {
  readonly values = new Map<string, unknown>();
  alarm = 0;
  async get<T>(key: string): Promise<T | undefined> {
    return structuredClone(this.values.get(key)) as T | undefined;
  }
  async put(key: string, value: unknown) {
    this.values.set(key, structuredClone(value));
  }
  async delete(key: string) {
    return this.values.delete(key);
  }
  async deleteAll() {
    this.values.clear();
  }
  async setAlarm(time: number) {
    this.alarm = time;
  }
}
export function bindings(env: Env) {
  const stores = new Map<string, MemoryStorage>();
  function namespace(limiter: boolean) {
    const objects = new Map<string, EnrollmentSession | EnrollmentLimiter>();
    return {
      idFromName: (name: string) => name,
      get: (name: string) => ({
        fetch: (input: Request | string, init?: RequestInit) => {
          if (!objects.has(name)) {
            const storage = new MemoryStorage();
            stores.set(name, storage);
            const ctx = { storage } as unknown as DurableObjectState;
            objects.set(name, limiter ? new EnrollmentLimiter(ctx) : new EnrollmentSession(ctx, env));
          }
          return objects.get(name)!.fetch(input instanceof Request ? input : new Request(input, init));
        },
      }),
    } as unknown as DurableObjectNamespace;
  }
  env.SESSIONS = namespace(false);
  env.LIMITS = namespace(true);
  return stores;
}
