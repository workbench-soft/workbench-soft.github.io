import type { MachinePhase } from '../shared/machine-phase.ts';

export type TransportPhase = MachinePhase | 'disconnected';
export type TransportAction = 'play' | 'pause' | 'reset';

export function transportModel(connected: boolean, phase: MachinePhase) {
  const visible: TransportPhase = connected ? phase : 'disconnected';
  return {
    phase: visible,
    label: visible.toUpperCase(),
    playLabel: phase === 'paused' ? 'Resume' : phase === 'victory' ? 'Run again' : 'Run machine',
    play: connected && phase !== 'running' && phase !== 'timeout',
    pause: connected && phase === 'running',
    reset: connected,
  };
}
