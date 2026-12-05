import { vi } from 'vitest';
import { RunOutboxController } from './run-outbox-controller.ts';
import { RunFlight } from './run-outbox-flight.ts';
import { controlView, runActor } from './run-outbox-test-support.ts';
import type { RunOutboxStorage } from './run-outbox-storage.ts';
import type { RunStatus } from './run-control-state.ts';

export const snapshot = () => ({ rev: 5, view: controlView(), capabilities: ['step', 'speed'] });
export function fixture() {
  const storage = {
    read: vi.fn<RunOutboxStorage['read']>().mockResolvedValue(undefined),
    stage: vi.fn<RunOutboxStorage['stage']>().mockResolvedValue(true),
    settle: vi.fn<RunOutboxStorage['settle']>().mockResolvedValue(undefined),
  };
  const status = vi.fn<(status: RunStatus, message?: string) => void>();
  const controller = new RunOutboxController(new RunFlight('test-room', runActor), storage, status);
  const link = { send: vi.fn<(value: object) => void>(), reconnect: vi.fn<() => void>() };
  return { storage, status, controller, link };
}
