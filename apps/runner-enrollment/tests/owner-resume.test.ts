import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  appSlug,
  enrollmentReady,
  existingApp,
  missingSecrets,
  nextStage,
  recoverSecrets,
  secretNames,
} from '../scripts/setup-state.mjs';

const app = {
  slug: appSlug,
  owner: { login: 'workbench-soft', type: 'Organization' },
  id: 42,
  client_id: 'Iv1.client',
};

test('owner setup checks readiness, saved credentials and existing Apps before creation', () => {
  const defaults = { ready: false, missing: secretNames, app: null, create: false, resume: false };
  assert.equal(nextStage(defaults), 'inspect');
  assert.equal(nextStage({ ...defaults, create: true }), 'create');
  assert.equal(nextStage({ ...defaults, resume: true }), 'recover');
  assert.equal(nextStage({ ...defaults, app, create: true }), 'recover');
  assert.equal(nextStage({ ...defaults, missing: secretNames.slice(1), create: true }), 'recover');
  assert.equal(nextStage({ ...defaults, missing: [], create: true }), 'deploy');
  assert.equal(nextStage({ ...defaults, ready: true, create: true }), 'ready');
});

test('only a successful strict boolean readiness response is accepted', async () => {
  assert.equal(await enrollmentReady(async () => Response.json({ ready: true })), true);
  assert.equal(await enrollmentReady(async () => Response.json({ ready: 'true' })), false);
  assert.equal(await enrollmentReady(async () => Response.json({ ready: true }, { status: 503 })), false);
  assert.equal(
    await enrollmentReady(async () => {
      throw new Error('offline');
    }),
    false,
  );
});

test('secret discovery uses names only and fails closed on malformed results', async () => {
  const missing = await missingSecrets(async (args: string[]) => {
    assert.deepEqual(args.slice(-2), ['--json', 'name']);
    return [{ name: secretNames[0] }, { name: 'OTHER' }];
  });
  assert.deepEqual(missing, secretNames.slice(1));
  await assert.rejects(
    missingSecrets(async () => ({})),
    /Could not verify/,
  );
});

test('an invisible private App does not imply absence; wrong ownership is rejected', async () => {
  assert.deepEqual(await existingApp(async () => app), app);
  assert.equal(
    await existingApp(async () => {
      throw new Error('not visible');
    }),
    null,
  );
  await assert.rejects(
    existingApp(async () => ({ ...app, owner: { login: 'other' } })),
    /Unexpected App identity/,
  );
});

test('partial recovery saves only missing public identifiers, never replaces saved secrets', async () => {
  const calls: string[] = [];
  const actions = {
    execute: async (_command: string, args: string[], options: { input: string }) => {
      calls.push(`${args[2]}=${options.input}`);
    },
    openBrowser: async (_url: string) => {},
  };
  await recoverSecrets([secretNames[0]], app, actions);
  assert.deepEqual(calls, [`${secretNames[0]}=42`]);
  await assert.rejects(
    recoverSecrets([secretNames[2], secretNames[3]], app, actions),
    /Complete the missing credentials/,
  );
  assert.equal(calls.length, 1);
});
