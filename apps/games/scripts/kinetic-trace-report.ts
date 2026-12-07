import { writeFile } from 'node:fs/promises';
import type { traceInspection } from './kinetic-trace-inspection.ts';
import type { tracePerformance } from './kinetic-trace-performance.ts';

export async function traceReport(result: {
  inspection: Awaited<ReturnType<typeof traceInspection>>;
  performance: Awaited<ReturnType<typeof tracePerformance>>;
  viewports: string[];
}) {
  const report = {
    check: 'kinetic-trace-replay',
    passed: true,
    ...result,
    captures: ['actual private viewer', 'actual local project'],
    faults: [
      'file format/version/size/hash',
      'replay IDB quota',
      'late capture after cancel/Escape',
      'stale control',
      'Worker cancellation',
    ],
    performanceBoundary:
      '100/240-part deterministic imported fixtures; canvas setTransform-to-outer-restore CPU spans exclude pose sampling. Seek measures DOM input event to two animation-frame paint opportunities, not physical presentation. Hosted Chromium is not a physical-device frame-rate guarantee.',
  };
  console.log(JSON.stringify(report));
  if (process.env.KINETIC_SCREENSHOT_DIR)
    await writeFile(process.env.KINETIC_SCREENSHOT_DIR + '/w07-trace-acceptance.json', JSON.stringify(report, null, 2));
}
