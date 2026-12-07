import type { MachinePhase } from './machine-phase.ts';

export const RUN_PROTOCOL = 1;
export const RUN_COMMAND = 'run-command';
export const RUN_CAPABILITIES = ['step', 'speed'] as const;
export type RunSpeed = 0.25 | 0.5 | 1 | 2;
export const isRunSpeed = (value: unknown): value is RunSpeed =>
  value === 0.25 || value === 0.5 || value === 1 || value === 2;

export type RunControlView = {
  controlRev: number;
  runId?: string;
  tick: number;
  speed: RunSpeed;
  elapsedMs: number;
  phase: MachinePhase;
};
export type RunOperation = { t: 'step'; expectedTick: number } | { t: 'speed'; speed: RunSpeed };
export type RunCommand = {
  t: typeof RUN_COMMAND;
  v: typeof RUN_PROTOCOL;
  commandId: string;
  expectedRev: number;
  expectedControlRev: number;
  runId: string | null;
  op: RunOperation;
};
export type RunAck = {
  t: 'run-ack';
  commandId: string;
  rev: number;
  controlRev: number;
  runId?: string;
  tick: number;
};
export type RunReject = {
  t: 'run-reject';
  commandId: string;
  rev: number;
  controlRev: number;
  reason: 'conflict' | 'invalid' | 'id-reused' | 'unavailable';
};
