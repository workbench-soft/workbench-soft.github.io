import assert from 'node:assert/strict';
import { it } from 'vitest';
import { sessionCommandFixture } from './liquify-session-command-fixture.js';

it('validates brush settings and finishes a stroke before comparison or changing modes', () => {
  const { commands, calls } = sessionCommandFixture();
  assert.equal(commands.state.brush.mode, 'push');
  const brush = commands.state.brush;
  commands.setBrush({ ...brush, size: NaN });
  assert.deepEqual(calls, []);
  commands.setBrush({ mode: 'pucker', size: 2000, strength: 2, feather: -1 });
  assert.deepEqual(commands.state.brush, { mode: 'pucker', size: 1024, strength: 1, feather: 0 });
  assert.deepEqual(calls, ['finish', 'reset']);
  commands.setBefore(true);
  assert.equal(commands.enabled(), false);
  assert.deepEqual(calls.slice(-3), ['finish', 'reset', 'before:true']);
  commands.setBefore(false);
  assert.equal(commands.enabled(), true);
});

it('blocks duplicate Apply and Cancel until publication settles', async () => {
  const { commands, calls, complete } = sessionCommandFixture();
  commands.setBefore(true);
  const pending = commands.apply();
  assert.equal(commands.state.busy, true);
  assert.equal(commands.state.before, false);
  assert.equal(commands.enabled(), false);
  assert.equal(await commands.apply(), false);
  commands.cancel();
  assert.equal(calls.filter((call) => call === 'apply').length, 1);
  assert.equal(calls.includes('cancel'), false);
  complete(true);
  assert.equal(await pending, true);
  assert.equal(commands.state.phase, 'closed');
  assert.equal(calls.at(-1), 'detach');
  assert.equal(commands.state.busy, false);
});

it('keeps a prepared failed commit mounted for retry without re-enabling editing', async () => {
  const { commands, calls, fail, complete } = sessionCommandFixture();
  const pending = commands.apply();
  fail();
  assert.equal(await pending, false);
  assert.equal(commands.state.error, true);
  assert.equal(commands.state.phase, 'prepared');
  assert.equal(commands.enabled(), false);
  assert.equal(calls.includes('detach'), false);
  const retry = commands.apply();
  complete(true);
  assert.equal(await retry, true);
  assert.equal(commands.state.error, false);
  assert.equal(calls.at(-1), 'detach');
});

it('does not publish after a failed pending stroke and detaches on cancel', async () => {
  const { commands, calls, fixture } = sessionCommandFixture();
  fixture.failFinish = true;
  assert.equal(await commands.apply(), false);
  assert.equal(commands.state.error, true);
  assert.equal(calls.includes('apply'), false);
  assert.equal(commands.state.canApply, false);
  assert.equal(commands.enabled(), false);
  fixture.failFinish = false;
  assert.equal(await commands.apply(), false);
  commands.cancel();
  assert.deepEqual(calls.slice(-2), ['detach', 'cancel']);
});

it('detaches during unmount and cancels a failed prepared commit only after it settles', async () => {
  const { commands, calls, fixture, fail } = sessionCommandFixture();
  const pending = commands.apply();
  commands.dispose();
  const changes = fixture.changes;
  assert.equal(calls.at(-1), 'detach');
  assert.equal(calls.includes('cancel'), false);
  fail();
  assert.equal(await pending, false);
  assert.equal(commands.state.phase, 'closed');
  assert.deepEqual(calls.slice(-2), ['detach', 'cancel']);
  assert.equal(fixture.changes, changes);
});

it('closes an unchanged commit without a cancellation or duplicate publication', async () => {
  const { commands, complete, calls } = sessionCommandFixture();
  const pending = commands.apply();
  complete(false);
  assert.equal(await pending, false);
  assert.equal(commands.state.phase, 'closed');
  commands.cancel();
  assert.equal(calls.includes('cancel'), false);
  assert.equal(calls.filter((call) => call === 'apply').length, 1);
});
