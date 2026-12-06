import { configured } from './app-jwt.ts';
import { privateDefaultGroup } from './group.ts';
import { installationToken } from './installation.ts';
import type { Env } from './types.ts';
const checks = new WeakMap<Env, { until: number; value: Promise<boolean> }>();
export async function ready(env: Env) {
  if (!configured(env)) return false;
  const cached = checks.get(env);
  if (cached && cached.until > Date.now()) return cached.value;
  const value = installationToken(env)
    .then(privateDefaultGroup)
    .then(
      () => true,
      () => false,
    );
  checks.set(env, { until: Date.now() + 60000, value });
  return value;
}
