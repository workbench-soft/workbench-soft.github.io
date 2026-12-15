import { expect, it } from 'vitest';
import { awaitPaintPort, getPaintPort } from '../engine/paint-port-registry.js';
import { registerLiquifyPort, type LiquifySessionPort } from './liquify-port.js';

it('registers an unopened Liquify session for waiting and late consumers', async () => {
  const target = new EventTarget();
  let opened = 0;
  const open: LiquifySessionPort = async () => {
    opened++;
    return { reason: 'sharedUnsupported' };
  };
  const waiting: LiquifySessionPort[] = [];
  const stop = awaitPaintPort<LiquifySessionPort>(target, 'liquify-session', (port) => waiting.push(port));
  const unregister = registerLiquifyPort(target, open);
  expect(waiting).toEqual([open]);
  expect(getPaintPort<LiquifySessionPort>(target, 'liquify-session')).toBe(open);
  const late: LiquifySessionPort[] = [];
  awaitPaintPort<LiquifySessionPort>(target, 'liquify-session', (port) => late.push(port));
  expect(late).toEqual([open]);
  expect(opened).toBe(0);
  expect(await late[0]()).toEqual({ reason: 'sharedUnsupported' });
  expect(opened).toBe(1);
  unregister();
  expect(getPaintPort(target, 'liquify-session')).toBeUndefined();
  stop();
});

it('does not unregister a newer opener or notify a canceled consumer', () => {
  const target = new EventTarget();
  const waiting: LiquifySessionPort[] = [];
  const stop = awaitPaintPort<LiquifySessionPort>(target, 'liquify-session', (port) => waiting.push(port));
  stop();
  const open: LiquifySessionPort = async () => ({ reason: 'sharedUnsupported' });
  const newer: LiquifySessionPort = async () => ({ reason: 'sharedUnsupported' });
  const unregister = registerLiquifyPort(target, open);
  const unregisterNewer = registerLiquifyPort(target, newer);
  unregister();
  expect(waiting).toEqual([]);
  expect(getPaintPort<LiquifySessionPort>(target, 'liquify-session')).toBe(newer);
  unregisterNewer();
  expect(getPaintPort(target, 'liquify-session')).toBeUndefined();
});
