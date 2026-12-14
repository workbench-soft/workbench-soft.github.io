import type { MachinePhase } from '../shared/machine-phase.ts';
import type { FramePose } from '../shared/machine-space-frame.ts';
import type { Body, Blueprint } from '../shared/machine.ts';
import type { DeliveryCheck } from '../shared/machine-delivery-checks.ts';
import type { Participant } from '../shared/machine-participant.ts';
import type { EditAck, EditReject } from '../shared/machine-edit-envelope.ts';
import type { HistoryView } from '../shared/machine-history-command.ts';
import type { RunAck, RunReject, RunControlView } from '../shared/machine-run-control-command.ts';
import type { MachineSoundFrame } from '../shared/machine-sound-types.ts';
import type { InspectionFrame } from '../shared/machine-inspection-protocol.ts';
import type { PolicyResult, RoomPolicy } from '../shared/machine-room-policy.ts';
import type * as Records from '../shared/machine-room-records.ts';
import type { RoundView } from '../shared/machine-room-round.ts';
import type { ResumeReceipts } from '../shared/machine-resume.ts';
import type { PresenceBroadcast } from '../shared/machine-presence.ts';
import type { FireMark } from '../shared/machine-fire-state.ts';
type Pose = FramePose;
export type Incoming =
  | ResumeReceipts
  | {
      t: 'state';
      rev?: number;
      recoveryNotice?: string;
      roomCompleted?: number;
      round?: RoundView;
      editProtocol?: number;
      editCapabilities?: readonly string[];
      history?: HistoryView;
      runProtocol?: number;
      runCapabilities?: readonly string[];
      transportProtocol?: number;
      transportCapabilities?: readonly string[];
      runControl?: RunControlView;
      inspectionProtocol?: number;
      policy?: RoomPolicy;
      activity?: Records.ActivityEntry[];
      snapshots?: Records.SnapshotSummary[];
      design: Blueprint;
      live: Body[];
      running: boolean;
      runId?: string;
      switchRevision?: number;
      phase?: MachinePhase;
      count: number;
      level: number;
      won: boolean;
      progress?: number[];
      deliveryChecks?: readonly DeliveryCheck[];
      signals?: string[];
    }
  | {
      t: 'frame';
      live: Pose[];
      progress?: number[];
      deliveryChecks?: readonly DeliveryCheck[];
      signals?: string[];
      impact?: number;
      audio?: MachineSoundFrame;
      marks?: [string, FireMark][];
      /** G09 bellows puffing this tick. */
      air?: string[];
      runId?: string;
      tick?: number;
      controlRev?: number;
      frame?: number;
      elapsedMs?: number;
      roundId?: string;
    }
  | {
      t: 'run-state';
      rev: number;
      runControl: RunControlView;
      runId?: string;
      switchRevision: number;
      running: boolean;
      phase: MachinePhase;
      won: boolean;
      progress: number[];
      deliveryChecks?: readonly DeliveryCheck[];
      signals: string[];
    }
  | { t: 'cursor'; id: string; x: number; y: number }
  | { t: 'peers'; count: number }
  | { t: 'notice'; message: string; code?: string }
  | { t: 'leave'; id: string }
  | PresenceBroadcast
  | { t: 'welcome'; id: string; member?: Participant; frameAck?: boolean; heartbeat?: number }
  | { t: 'pong'; v: number }
  | EditAck
  | EditReject
  | RunAck
  | RunReject
  | PolicyResult
  | Records.SnapshotResult
  | Records.SnapshotDesign
  | Records.SnapshotNotice
  | { t: 'member'; member: Participant }
  | { t: 'policy-denied'; detail: string }
  | InspectionFrame
  | { t: 'inspection-error'; v: 1; requestId: string; message: string }
  | { t: 'replay-result'; v: 1; requestId: string; document: unknown };
