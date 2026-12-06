import { mkdir } from 'node:fs/promises';
import type { Page } from 'playwright';
import { fragmentTimings } from './kinetic-fragment-support.ts';
import { fragmentRoomSmoke } from './kinetic-fragment-room-smoke.ts';
import { fragmentConstructionSmoke } from './kinetic-fragment-construction-smoke.ts';
import { fragmentProjectSmoke } from './kinetic-fragment-project-smoke.ts';
import { fragmentLocalSmoke } from './kinetic-fragment-local-smoke.ts';

export async function fragmentSmoke(source: Page) {
  if (process.env.KINETIC_SCREENSHOT_DIR) await mkdir(process.env.KINETIC_SCREENSHOT_DIR, { recursive: true });
  const start = fragmentTimings.length;
  const fragment = await fragmentRoomSmoke(source);
  await fragmentConstructionSmoke(source);
  await fragmentProjectSmoke(source);
  await fragmentLocalSmoke(source, fragment);
  const samples = fragmentTimings.slice(start);
  const summary = [...new Set(samples.map((sample) => sample.operation))].map((operation) => {
    const matching = samples.filter((sample) => sample.operation === operation);
    const values = matching.map((sample) => sample.milliseconds).toSorted((a, b) => a - b);
    return {
      operation,
      samples: values.length,
      medianMs: Math.round(values[Math.floor(values.length / 2)]),
      p95Ms: Math.round(values[Math.min(values.length - 1, Math.floor(values.length * 0.95))]),
      meanMsPerPart: Math.round(
        matching.reduce((sum, sample) => sum + sample.milliseconds / sample.parts, 0) / matching.length,
      ),
    };
  });
  console.log(
    'Kinetic fragment browser timings (hosted browser/transport, not physical-device latency): ' +
      JSON.stringify(summary),
  );
  console.log(
    'Kinetic fragments passed: atomic groups, real clipboard/fallback, author history, exact replay, 30-part keyboard/touch, 100-part export/restore and local persistence.',
  );
}
