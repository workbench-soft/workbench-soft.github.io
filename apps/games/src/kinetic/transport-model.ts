import type { MachinePhase } from '../shared/machine-phase.ts';

export type TransportPhase = MachinePhase | 'disconnected';
export type TransportAction = 'play' | 'pause' | 'reset';

export function transportModel(
  connected: boolean,
  phase: MachinePhase,
  canControl = connected,
  blockedReason?: string,
) {
  const visible: TransportPhase = connected ? phase : 'disconnected';
  return {
    phase: visible,
    label: !connected ? 'OFFLINE' : visible === 'edit' && blockedReason ? 'FIX LINKS' : visible.toUpperCase(),
    blockedReason,
    playLabel: phase === 'paused' ? 'Resume' : phase === 'victory' ? 'Run again' : 'Run machine',
    play: connected && canControl && !blockedReason && phase !== 'running' && phase !== 'timeout',
    pause: connected && canControl && phase === 'running',
    reset: connected && canControl,
  };
}
