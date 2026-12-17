import { describe, expect, it, vi } from 'vitest';

vi.mock('./mission-data.ts', () => ({
  MISSION_DATA_EVENT: 'kinetic-mission-data',
  missionDataReady: () => false,
  untilMissionData: async () => undefined,
}));
vi.mock('./feedback-ui.ts', () => ({
  updateFeedback: vi.fn<(id: string, value: string) => void>(),
  clearNotice: vi.fn<(value: string) => void>(),
}));
const { inMissionOrder, waitForMissions } = await import('./mission-data-gate.ts');
const feedback = await import('./feedback-ui.ts');

describe('room messages and mission data', () => {
  it('runs free workshop messages at once', () => {
    const run = vi.fn<() => void>();
    inMissionOrder({}, -1, run);
    inMissionOrder({}, undefined, run);
    expect(run).toHaveBeenCalledTimes(2);
  });

  it('holds a mission snapshot and the messages after it, in order', async () => {
    const owner = {};
    const order: string[] = [];
    const data = Promise.withResolvers<void>();
    const wait = () => data.promise;
    inMissionOrder(owner, -5, () => order.push('mission'), wait);
    inMissionOrder(owner, undefined, () => order.push('frame'), wait);
    expect(order).toEqual([]);
    data.resolve();
    await vi.waitFor(() => expect(order).toEqual(['mission', 'frame']));
    inMissionOrder(owner, undefined, () => order.push('later'), wait);
    expect(order).toEqual(['mission', 'frame', 'later']);
  });

  it('shows the failure, then takes it down once the data arrives', async () => {
    await waitForMissions(async (failed) => failed());
    expect(feedback.updateFeedback).toHaveBeenCalledWith('notice', expect.stringContaining('Missions could not load'));
    expect(feedback.clearNotice).toHaveBeenCalledWith(expect.stringContaining('Missions could not load'));
  });
});
