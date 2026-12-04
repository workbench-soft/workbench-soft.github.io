import assert from 'node:assert/strict';
import type { Browser } from 'playwright';
import { connected } from './kinetic-smoke-helpers.ts';
import { openPanel } from './kinetic-panel-smoke-support.ts';
import { installAudioFailure, type AudioFailureMode } from './kinetic-audio-failure-fixture.ts';
import { audioFailureState } from './kinetic-audio-failure-states.ts';
import { audioStorageFailure } from './kinetic-audio-failure-storage.ts';

export async function audioFailures(browser: Browser, origin: string) {
  const modes: AudioFailureMode[] = ['unsupported', 'constructor', 'resume', 'pending', 'none'];
  for (const mode of modes) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'dark' });
    const errors: string[] = [];
    try {
      await installAudioFailure(context, mode, mode === 'none');
      const page = await context.newPage();
      page.on('pageerror', (error) => errors.push(error.message));
      assert.equal((await page.goto(origin + '/games/kinetic/?new=1'))?.status(), 200);
      await connected(page);
      await openPanel(page, 'inspector');
      if (mode === 'none') await audioStorageFailure(page);
      else await audioFailureState(page, mode);
      assert.deepEqual(errors, []);
    } finally {
      await context.close();
    }
  }
  const report = {
    check: 'kinetic-audio-failures',
    passed: true,
    checks: [
      'unsupported API with remembered sound and forced colors',
      'native constructor failure',
      'native resume rejection and retry',
      'pending resume completion after mute',
      'denied preference writes and recovery',
    ],
    fixture:
      'Real native contexts with controlled constructor/resume failures; pending state is held by a fixture getter.',
  };
  console.log(JSON.stringify(report));
  return report;
}
