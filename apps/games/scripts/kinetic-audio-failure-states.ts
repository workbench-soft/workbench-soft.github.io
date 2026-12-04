import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { AudioFailureMode } from './kinetic-audio-failure-fixture.ts';
import { audioAxe, audioEvidence, audioFocus, audioStatus, tabToAudio } from './kinetic-audio-accessibility-support.ts';

export async function audioFailureState(page: Page, mode: AudioFailureMode) {
  if (mode === 'unsupported') {
    await audioStatus(page, 'unavailable');
    assert.equal(await page.locator('#sound').getAttribute('aria-pressed'), 'true');
    for (const id of ['sound', 'sound-volume', 'sound-effects-volume', 'sound-music-volume', 'sound-preview'])
      assert.equal(await page.locator('#' + id).isDisabled(), true);
    assert.match(await page.locator('#sound-status').innerText(), /workshop still works/);
    assert.equal(await page.locator('#play').isEnabled(), true);
  } else {
    await page.locator('#sound').click();
    await audioStatus(page, mode === 'pending' ? 'loading' : 'failed');
    assert.equal(await page.locator('#sound-preview').isDisabled(), true);
  }
  await page.locator('#sound-status').scrollIntoViewIfNeeded();
  await audioAxe(page);
  await audioEvidence(page, 'kinetic-audio-state-' + mode);
  if (mode === 'unsupported') {
    await page.emulateMedia({ forcedColors: 'active' });
    await page.locator('#sound').scrollIntoViewIfNeeded();
    await audioAxe(page);
    await audioEvidence(page, 'kinetic-audio-unsupported-forced-colors');
  }
  if (mode === 'pending') {
    const started = await page.evaluate(() => window.kineticAudioFailure.started);
    await page.locator('#sound').click();
    await audioStatus(page, 'off');
    await page.evaluate(() => window.kineticAudioFailure.release?.());
    await page.waitForFunction(() =>
      window.kineticAudioFailure.contexts.every((context) => context.state !== 'running'),
    );
    assert.equal(await page.locator('#sound').getAttribute('aria-pressed'), 'false');
    assert.equal(
      await page.evaluate(() => window.kineticAudioFailure.started),
      started,
      'Late resume while muted creates no voices',
    );
    await audioStatus(page, 'off');
  } else if (mode === 'constructor' || mode === 'resume') {
    assert.equal(await page.locator('#sound-retry').isVisible(), true);
    const attempts = await page.evaluate(
      () => window.kineticAudioFailure.attempts + window.kineticAudioFailure.resumes,
    );
    await tabToAudio(page, 'sound-retry');
    await audioFocus(page, 'sound-retry');
    assert.equal(
      await page.evaluate(() => window.kineticAudioFailure.attempts + window.kineticAudioFailure.resumes),
      attempts,
      'Tab navigation does not retry failed audio',
    );
    await page.evaluate(() => {
      window.kineticAudioFailure.mode = 'none';
    });
    await page.keyboard.press('Enter');
    await audioStatus(page, 'ready');
    await audioFocus(page, 'sound');
    assert.equal(
      await page.evaluate(
        () => window.kineticAudioFailure.contexts.filter((context) => context.state !== 'closed').length,
      ),
      1,
    );
    assert.equal(await page.locator('#sound-preview').isEnabled(), true);
    await audioAxe(page);
  }
}
