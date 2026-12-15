import { expect, it } from 'vitest';
import { awaitPaintPort, getPaintPort } from '../engine/paint-port-registry.js';
import { openLocalLiquify } from './liquify-local-session.js';
import { initializeLiquifyPort, type LiquifySessionPort } from './liquify-port.js';

it('publishes the local Liquify opener to waiting and late consumers, then releases it', () => {
  const target = new EventTarget();
  const waiting: LiquifySessionPort[] = [];
  const stopWaiting = awaitPaintPort(target, 'liquify-session', (port) => waiting.push(port));
  const unregister = initializeLiquifyPort(target);

  expect(waiting).toEqual([openLocalLiquify]);
  expect(getPaintPort<LiquifySessionPort>(target, 'liquify-session')).toBe(openLocalLiquify);

  const late: { port?: LiquifySessionPort } = {};
  awaitPaintPort(target, 'liquify-session', (port) => (late.port = port));
  expect(late.port).toBe(openLocalLiquify);

  unregister();
  expect(getPaintPort(target, 'liquify-session')).toBeUndefined();
  stopWaiting();
});
