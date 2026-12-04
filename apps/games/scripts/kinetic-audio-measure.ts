import type { Browser } from 'playwright';
import { measurementFixture } from './kinetic-audio-measure-route.ts';
import { requireAudio } from './kinetic-audio-metrics.ts';

export async function audioMeasurements(browser: Browser, origin: string) {
  const fixture = await measurementFixture(browser, origin);
  try {
    const baseline = await fixture.page.evaluate(async (base) => {
      const module: typeof import('./kinetic-audio-measure-scheduling.ts') = await import(
        base + 'baseline/scripts/kinetic-audio-measure-scheduling.ts'
      );
      return module.measureScheduling();
    }, fixture.url);
    const candidate = await fixture.page.evaluate(async (base) => {
      const module: typeof import('./kinetic-audio-measure-scheduling.ts') = await import(
        base + 'current/scripts/kinetic-audio-measure-scheduling.ts'
      );
      return module.measureScheduling();
    }, fixture.url);
    requireAudio(candidate.unchanged.parameterWrites === 0, 'Unchanged scene frames rescheduled AudioParams');
    requireAudio(
      candidate.unchanged.oscillatorAllocations === 0 && candidate.unchanged.gainAllocations === 0,
      'Unchanged frames allocated audio nodes',
    );
    requireAudio(candidate.muted.suspensionTimers === 0, 'Suspended mute scheduled repeated suspension timers');
    requireAudio(candidate.unchanged.p95MsPerFrame < 1, 'Warm scene audio scheduling exceeded 1 ms per frame');
    requireAudio(candidate.changedLevel.p95MsPerFrame < 1, 'Warm slider audio scheduling exceeded 1 ms per change');
    const pcm = await fixture.page.evaluate(async (base) => {
      const module: typeof import('./kinetic-audio-render-suite.ts') = await import(
        base + 'current/scripts/kinetic-audio-render-suite.ts'
      );
      return module.renderAudioSuite();
    }, fixture.url);
    requireAudio(
      pcm.timedRendering.supported || browser.browserType().name() === 'firefox',
      'This browser must support the timed native rendering suite',
    );
    return {
      source: fixture.source,
      pcm,
      scheduling: {
        baseline,
        candidate,
        method:
          'Native audio-node scheduling without rendering (currentTime = 0): 150 warm-up operations, 30 batches of 50 frames or changed levels; fresh equal loop snapshots',
        limits:
          'Synchronous JavaScript scheduling only, not gesture-to-speaker latency. Batch means can round to zero at browser clock resolution. Suspended mute timer counts use a deterministic task queue.',
      },
    };
  } finally {
    await fixture.context.close();
  }
}
