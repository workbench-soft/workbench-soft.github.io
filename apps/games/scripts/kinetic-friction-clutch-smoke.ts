import { openMissionTransitionWorkshop, joinFreeWorkshop } from './kinetic-free-workshop-fixture.ts';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { selectPart } from './kinetic-panel-smoke-support.ts';
import { connected, until } from './kinetic-smoke-helpers.ts';
import { angle, clutchTravelRate, watchClutch } from './kinetic-friction-clutch-observer.ts';
import { clutchFixture, clutchSignal, clutchSwitch, clutchTorqueLabel } from './kinetic-friction-clutch-setup.ts';
import { clutchScreenshots } from './kinetic-friction-clutch-screenshots.ts';
import { clutchMissionSmoke } from './kinetic-friction-clutch-mission.ts';

export async function frictionClutchSmoke(a: Page, b: Page) {
  const originals = [a.url(), b.url()];
  const watch = watchClutch(b);
  try {
    await openMissionTransitionWorkshop(a, a.url());
    await connected(a);
    await joinFreeWorkshop(a, b);
    await connected(b);
    const { drive, clutch, receiver, source } = await clutchFixture(a, b);
    await selectPart(a, clutch);
    await a.locator('#play').press('Enter');
    await b.waitForFunction(() => document.getElementById('mode')?.textContent === 'RUNNING');
    await clutchSignal(a, false);
    const released = watch.snapshot();
    await until(() => angle(watch.snapshot(), drive) - angle(released, drive) > 0.3, 'The uncoupled motor turns');
    assert.ok(Math.abs(angle(watch.snapshot(), receiver)) < 0.01, 'A released clutch supplies no drive');
    const beforeEngagement = watch.snapshot().sequence;
    await clutchSwitch(b, source, true);
    await clutchSignal(a, true);
    await until(
      () => watch.samples.some((sample) => sample.sequence > beforeEngagement && sample.signals.has(clutch)),
      'The authoritative signal engages the clutch',
    );
    const engaged = watch.samples.find((sample) => sample.sequence > beforeEngagement && sample.signals.has(clutch))!;
    await until(
      () => angle(watch.snapshot(), receiver) - angle(engaged, receiver) > 0.04,
      'The loaded receiver accelerates',
    );
    const moving = watch.snapshot();
    const inputTravel = angle(moving, drive) - angle(engaged, drive);
    const outputTravel = 2 * (angle(moving, receiver) - angle(engaged, receiver));
    assert.ok(inputTravel - outputTravel > 0.05, 'The loaded 128 px pulley slips relative to the 64 px drive');
    await a.locator('#pause').click();
    await b.waitForFunction(() => document.getElementById('mode')?.textContent === 'PAUSED');
    await clutchScreenshots(a, b, clutch);
    const paused = watch.snapshot();
    const design = watch.design;
    await b.reload();
    await connected(b);
    await until(() => watch.snapshot().sequence > paused.sequence, 'Reconnect returns a fresh authoritative state');
    assert.equal(watch.phase, 'paused');
    assert.deepEqual(watch.design, design, 'Reconnect preserves both belt links, the wire and the torque setting');
    assert.ok(
      Math.abs(angle(watch.snapshot(), receiver) - angle(paused, receiver)) < 0.01,
      'The paused rotor pose recovers',
    );
    await selectPart(b, clutch);
    assert.equal(await b.getByLabel(clutchTorqueLabel, { exact: true }).inputValue(), '1');
    assert.equal(await b.getByLabel(clutchTorqueLabel, { exact: true }).isDisabled(), true);
    await selectPart(b, source);
    assert.equal(await b.getByLabel('Live switch state', { exact: true }).inputValue(), '1');
    await a.locator('#play').click();
    await clutchSwitch(b, source, false);
    await clutchSignal(a, false);
    const firstCoast = await clutchTravelRate(watch, drive, receiver);
    const laterCoast = await clutchTravelRate(watch, drive, receiver);
    assert.ok(firstCoast > 0 && laterCoast > 0, 'The released receiver continues coasting');
    assert.ok(laterCoast <= firstCoast + 0.006, 'LOW removes drive instead of continuing to accelerate the load');
    await clutchSwitch(b, source, true);
    await clutchSignal(a, true);
    const reengaged = await clutchTravelRate(watch, drive, receiver);
    assert.ok(reengaged > laterCoast + 0.007, 'A fresh HIGH restores actual receiver acceleration');
    await a.locator('#reset').click();
    await b.waitForFunction(() => document.getElementById('mode')?.textContent === 'EDIT');
    await selectPart(b, source);
    assert.equal(await b.getByLabel('Initial switch state', { exact: true }).inputValue(), '0');
    await until(() => Math.abs(angle(watch.snapshot(), receiver)) < 0.001, 'Reset restores the rotor angle');
    assert.deepEqual(watch.design, design, 'Reset preserves the saved mechanism');
    await clutchMissionSmoke(a, b);
  } finally {
    watch.stop();
    await Promise.all([a.goto(originals[0]), b.goto(originals[1])]);
    await Promise.all([connected(a), connected(b)]);
  }
}
