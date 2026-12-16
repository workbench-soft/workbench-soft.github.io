import assert from 'node:assert/strict';
import { test } from 'node:test';
import { waitForShareCompletion } from '../../../scripts/paint-browser-authenticated-share-diagnostics.mjs';

test('accepts successful Share closure without consulting diagnostics', async () => {
  let evaluated = false;
  const page = {
    evaluate: () => {
      evaluated = true;
    },
  };
  const dialog = { waitFor: async (options) => assert.deepEqual(options, { state: 'hidden' }) };
  await waitForShareCompletion(page, dialog, ['POST', 'PUT']);
  assert.equal(evaluated, false);
});

test('retains the original timeout while reporting safe Share state', async () => {
  const timeout = new Error('locator timeout');
  const page = { evaluate: async () => ({ connection: 'connected', durable: false, pendingOperations: 1 }) };
  const dialog = {
    waitFor: async () => {
      throw timeout;
    },
    getAttribute: async () => 'true',
    getByRole: (role) => {
      assert.equal(role, 'alert');
      return { allTextContents: async () => ['The project could not be shared.'] };
    },
  };
  await assert.rejects(
    waitForShareCompletion(page, dialog, ['POST', 'PUT']),
    (error) => {
      assert.equal(error.cause, timeout);
      assert.match(error.message, /"busy":"true"/);
      assert.match(error.message, /"pendingOperations":1/);
      assert.match(error.message, /"writes":\["POST","PUT"\]/);
      assert.match(error.message, /The project could not be shared/);
      assert.doesNotMatch(error.message, /https:\/\/|Bearer|invite=/);
      return true;
    },
  );
});

test('falls back when instrumentation is unavailable, without hiding failure', async () => {
  const page = {
    evaluate: async () => {
      throw new Error('page closed');
    },
  };
  const dialog = {
    waitFor: async () => {
      throw new Error('timeout');
    },
    getAttribute: async () => {
      throw new Error('detached');
    },
    getByRole: () => ({
      allTextContents: async () => {
        throw new Error('detached');
      },
    }),
  };
  await assert.rejects(waitForShareCompletion(page, dialog, []), /"status":null,"writes":\[\]/);
});
