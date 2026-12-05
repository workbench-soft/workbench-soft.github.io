import { V2Build } from './machine-v2-build.ts';
import { V2_PATTERNS } from './machine-v2-patterns.ts';
import { v2Timing } from './machine-v2-timing.ts';
import { v2Logic } from './machine-v2-logic.ts';
import { v2Mechanical } from './machine-v2-mechanical.ts';
import { v2Delivery } from './machine-v2-delivery.ts';
import { v2Random } from './machine-v2-sources.ts';

export function compileV2(seed: number, jitter: number) {
  const index = (seed - 1) % V2_PATTERNS.length;
  const pattern = V2_PATTERNS[index];
  const value = v2Random(seed, 0x16a2);
  const build = new V2Build('V2 · ' + seed + ' / ' + pattern.title, pattern.objective, jitter);
  if (index < 3 || index === 7) v2Timing(build, pattern.id, value);
  else if (index < 7) v2Logic(build, pattern.id, value);
  else if (index < 11) v2Mechanical(build, pattern.id, value);
  else v2Delivery(build, value);
  build.finish();
  return { build, pattern };
}
