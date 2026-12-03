import type { MachinePhase } from '../shared/machine-phase.ts';

export type TransportPhase = MachinePhase | 'disconnected';
export type TransportAction = 'play' | 'pause' | 'reset';

export function transportModel(connected: boolean, phase: MachinePhase, canControl = connected) {
  const visible: TransportPhase = connected ? phase : 'disconnected';
  return {
    phase: visible,
    label: visible.toUpperCase(),
    playLabel: phase === 'paused' ? 'Resume' : phase === 'victory' ? 'Run again' : 'Run machine',
    play: connected && canControl && phase !== 'running' && phase !== 'timeout',
    pause: connected && canControl && phase === 'running',
    reset: connected && canControl,
  };
}
