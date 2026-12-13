import { workbenchNoticeCopy } from './workbench-notice-copy.ts';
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
  const t = workbenchNoticeCopy();
  return {
    phase: visible,
    label: !connected ? t.offline : phase === 'edit' && blockedReason ? t.fixLinks : t.phases[phase],
    blockedReason,
    playLabel: phase === 'paused' ? t.resume : phase === 'victory' ? t.runAgain : t.run,
    play: connected && canControl && !blockedReason && phase !== 'running' && phase !== 'timeout',
    pause: connected && canControl && phase === 'running',
    reset: connected && canControl,
  };
}
