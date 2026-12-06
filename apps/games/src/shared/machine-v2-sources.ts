import type { V2FragmentId } from './machine-v2-fragments.ts';
import { V2Build } from './machine-v2-build.ts';

export const V2_SOURCES = ['optical', 'pressure', 'limit', 'contact'] as const;
export function v2Source(build: V2Build, fragment: V2FragmentId, key = 'source', x = 100, on = true) {
  if (fragment === 'manual') return build.add(fragment, key, x, 100, true, { switchOn: on });
  if (fragment === 'clock') return build.add(fragment, key, x, 100, true);
  const sensor = build.add(fragment, key, x, 180, true);
  const payload = build.body(fragment === 'pressure' ? 'weight' : 'ball', fragment, key + '-payload', x, 100);
  build.connect(payload, sensor, 'contact');
  return sensor;
}

export function v2Random(seed: number, salt: number) {
  let value = Math.imul(seed ^ salt, 0x9e3779b1) >>> 0;
  value ^= value >>> 16;
  value = Math.imul(value, 0x85ebca6b) >>> 0;
  return (value ^ (value >>> 13)) >>> 0;
}
