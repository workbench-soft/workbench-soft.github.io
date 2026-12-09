import { readFile } from 'node:fs/promises';
import type { Body } from '../src/shared/machine.ts';

export async function witness(file: string, tick: number) {
  const marker = 'KINETIC_TEST_STEP_WITNESS ';
  for (const line of (await readFile(file, 'utf8')).split('\n')) {
    const index = line.indexOf(marker);
    if (index < 0) continue;
    const value = JSON.parse(line.slice(line.indexOf('{', index), line.lastIndexOf('}') + 1)) as {
      tick: number;
      live: Body[];
      progress: number[];
      signals: string[];
    };
    if (value.tick === tick) return value;
  }
  throw Error('Missing committed live step witness');
}
