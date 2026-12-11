import { describe, expect, it } from 'vitest';
import { kineticAlerts, joinSuccess, type KineticWindow } from './kinetic-alert-thresholds.ts';

const quiet: KineticWindow = {
  tickP95Ms: 4,
  payloadBytesPerSecondPerClient: 45_000,
  pendingMax: 8,
  joins: 400,
  rejects: 5,
  capacityRejects: 5,
  saveFailures: 0,
  overloads: 0,
  timeouts: 3,
  clientErrors: 0,
  pageReports: 0,
};

describe('Kinetic alert thresholds', () => {
  it('stays quiet inside every budget and ignores room-full rejects', () => {
    expect(kineticAlerts(quiet)).toEqual([]);
    expect(joinSuccess(quiet)).toBe(1);
  });

  it('warns at the budgets and pages on a failed save or low join success', () => {
    const ids = kineticAlerts({
      ...quiet,
      tickP95Ms: 8.5,
      payloadBytesPerSecondPerClient: 70_000,
      pendingMax: 60,
      saveFailures: 1,
      overloads: 2,
      rejects: 10,
      capacityRejects: 0,
    }).map((alert) => `${alert.id}:${alert.severity}`);
    expect(ids).toEqual([
      'tick-p95:warn',
      'payload:warn',
      'tick-backlog:warn',
      'save-failure:page',
      'overload:warn',
      'join-success:page',
    ]);
  });

  it('needs twenty join attempts before judging join success', () => {
    expect(kineticAlerts({ ...quiet, joins: 10, rejects: 5, capacityRejects: 0 })).toEqual([]);
  });

  it('warns when client errors exceed 0.1% of page reports and skips missing metrics', () => {
    const window = { ...quiet, tickP95Ms: undefined, clientErrors: 3, pageReports: 1000 };
    expect(kineticAlerts(window)).toEqual([{ id: 'client-errors', severity: 'warn', value: 0.003, limit: 0.001 }]);
  });
});
