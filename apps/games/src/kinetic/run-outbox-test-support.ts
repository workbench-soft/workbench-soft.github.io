import type { RunControlView } from '../shared/machine-run-control-command.ts';
import { RunFlight } from './run-outbox-flight.ts';
export const runActor = '11111111-1111-4111-8111-111111111111';
export const runCommandId = '22222222-2222-4222-8222-222222222222';
export const runIdentity = '33333333-3333-4333-8333-333333333333';
export const controlView = (overrides: Partial<RunControlView> = {}): RunControlView => ({
  controlRev: 3,
  runId: runIdentity,
  tick: 12,
  speed: 1,
  elapsedMs: 200,
  phase: 'paused',
  ...overrides,
});
export function runFlight() {
  const flight = new RunFlight('test-room', runActor);
  flight.snapshot = { rev: 5, view: controlView(), capabilities: ['step', 'speed'] };
  return flight;
}
export function pendingRun() {
  return runFlight().create({ t: 'step', expectedTick: 12 }, runCommandId)!;
}
export const stepReceipt = () => ({
  t: 'run-ack' as const,
  commandId: runCommandId,
  rev: 5,
  controlRev: 4,
  runId: runIdentity,
  tick: 13,
});
