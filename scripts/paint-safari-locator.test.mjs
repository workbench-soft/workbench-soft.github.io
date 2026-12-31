import assert from 'node:assert/strict';
import test from 'node:test';
import { createContext, runInContext } from 'node:vm';
import { openPage } from './paint-safari-page.mjs';

test('a phone control receives a touch and release at its visible center', async () => {
  const sent = [];
  const node = {
    checkVisibility: () => true,
    scrollIntoView: () => {},
    contains: (target) => target === node,
    getBoundingClientRect: () => ({ left: 340, top: 10, right: 420, bottom: 54 }),
  };
  const context = createContext({
    innerWidth: 390,
    innerHeight: 700,
    document: { querySelectorAll: () => [node], elementFromPoint: () => node },
  });
  const session = {
    post(path, { script, args, actions }) {
      if (path === '/actions') return sent.push(actions[0]);
      assert.equal(path, '/execute/async');
      const execute = runInContext(`(function () { ${script} })`, context);
      return new Promise((resolve) => execute(...args, resolve));
    },
    close: (path) => sent.push(path),
  };
  await openPage(session, { pointer: 'touch' }).locator('#undo').click();
  assert.deepEqual(sent, [
    {
      type: 'pointer',
      id: 'touch',
      parameters: { pointerType: 'touch' },
      actions: [
        { type: 'pointerMove', duration: 16, x: 365, y: 32 },
        { type: 'pointerDown', button: 0 },
      ],
    },
    '/actions',
  ]);
});
