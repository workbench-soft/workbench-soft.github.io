// LOAD3: the build fails when the menu or the workshop downloads more script than its limit.
import { FIRST_LOAD_LIMITS, firstLoadSizes, overLimits } from './kinetic-first-load-budget-check.ts';

const sizes = firstLoadSizes('dist/games');
const kb = (bytes: number) => (bytes / 1000).toFixed(1) + ' KB';
for (const [screen, bytes] of Object.entries(sizes))
  console.log(`kinetic first load ${screen}: ${kb(bytes)} of ${kb(FIRST_LOAD_LIMITS[screen as keyof typeof sizes])}`);
const over = overLimits(sizes);
if (over.length) {
  console.error('Kinetic first load is over its limit. See specs/kinetic-first-load.md.\n' + over.join('\n'));
  process.exit(1);
}
