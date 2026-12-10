import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { replayProfileDocument } from './kinetic-replay-profile-fixture.ts';
import { paint } from './kinetic-panel-smoke-support.ts';
import { traceReady, traceShot } from './kinetic-trace-support.ts';
import { traceProbe } from './kinetic-trace-probe.ts';
const p95 = (values: number[]) => values.toSorted((a, b) => a - b)[Math.ceil(values.length * 0.95) - 1];

export async function tracePerformance(page: Page) {
  const results = [];
  for (const parts of [100, 240]) {
    const raw = JSON.stringify(await replayProfileDocument(parts));
    const start = performance.now();
    await page
      .locator('#replay-import')
      .setInputFiles({ name: 'profile-' + parts + '.json', mimeType: 'application/json', buffer: Buffer.from(raw) });
    await traceReady(page);
    const preparedMs = performance.now() - start;
    assert.equal(await page.locator('#replay-part option').count(), parts);
    await page.locator('#replay-part').selectOption('0');
    const canvas = await page.locator('#replay-canvas').elementHandle(),
      timeline = await page.locator('#replay-timeline').elementHandle();
    await paint(page);
    const probe = await traceProbe(page);
    try {
      // DOM and canvas layout can queue a final paint after a recording import.
      // A continuous frame loop cannot satisfy this bounded quiescence check.
      await page.waitForFunction((value) => value.idleFor() >= 200, probe, { polling: 50, timeout: 3000 });
      await probe.evaluate((value) => value.reset());
      await page.waitForTimeout(650);
      const idle = await probe.evaluate((value) => value.read());
      assert.equal(idle.draws.length, 0, 'A paused replay schedules no idle canvas draws');
      assert.equal(idle.frames, 0, 'A settled paused replay schedules no idle animation frames');
      await page.locator('#replay-speed').selectOption('0.25');
      await page.locator('#replay-play').press('Enter');
      await page.locator('#replay-play[aria-pressed="true"]').waitFor();
      await probe.evaluate((value) => value.reset());
      const started = performance.now();
      await page.waitForTimeout(1300);
      const elapsed = performance.now() - started,
        playing = await probe.evaluate((value) => value.read());
      await page.locator('#replay-play').press('Enter');
      assert.ok(
        playing.draws.length >= 10 && playing.frames >= 10,
        'The measurement covers actual animated canvas frames',
      );
      for (const changes of [playing.clockChanges, playing.partChanges])
        assert.ok(
          changes > 0 && changes <= Math.ceil(elapsed / 250) + 1,
          'Readouts update at most 4 Hz plus the observation boundary',
        );
      for (let index = 0; index < 10; index++) {
        await probe.evaluate((value) => value.armSeek());
        await page.locator('#replay-timeline').press(index % 2 ? 'Home' : 'End');
        await paint(page);
      }
      const measured = await probe.evaluate((value) => value.read());
      assert.equal(measured.seeks.length, 10);
      assert.ok(p95(measured.seeks) < 200, 'Native seek input-to-two-paints p95 stays below 200 ms');
      assert.ok(p95(playing.draws) < 50, 'Observed canvas command span p95 stays below 50 ms');
      assert.equal(await page.locator('#replay-canvas').evaluate((node, previous) => node === previous, canvas), true);
      assert.equal(
        await page.locator('#replay-timeline').evaluate((node, previous) => node === previous, timeline),
        true,
      );
      results.push({
        parts,
        ticks: 120,
        preparedMs,
        idle,
        readoutWindowMs: elapsed,
        clockChanges: playing.clockChanges,
        partChanges: playing.partChanges,
        canvasDraws: playing.draws.length,
        drawP95Ms: p95(playing.draws),
        seekP95Ms: p95(measured.seeks),
      });
      await traceShot(page, 'profile-' + parts + '-parts');
    } finally {
      await probe.evaluate((value) => value.dispose());
      await probe.dispose();
      await canvas?.dispose();
      await timeline?.dispose();
    }
  }
  return results;
}
