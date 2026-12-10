// Room game modes N05–N08. Access roles (owner/editor/viewer) stay separate
// from the gameplay specialties stored here.
export const MODE_STATE_VERSION = 1;
export const MODE_KEY = 'kinetic-mode-v1';
export const MODE_IDS = ['free', 'roles', 'turns', 'competition'] as const;
export type ModeId = (typeof MODE_IDS)[number];
export const SPECIALTIES = ['mechanic', 'electrician', 'operator'] as const;
export type Specialty = (typeof SPECIALTIES)[number];
export type RoundPhase = 'lobby' | 'playing' | 'finished';
export const PLAYER_LIMIT = 12;
export const TURN_SECONDS = [0, 30, 60, 120, 300] as const;
export const BUILD_SECONDS = [0, 300, 600, 900, 1800] as const;
export const AWAY_GRACE_MS = 30_000;

export type Player = { participantId: string; ready: boolean; joined: number; awayAt?: number };
export type RoleRequest = { participantId: string; specialty: Specialty };
export type RoleState = { assignments: Record<string, Specialty[]>; requests: RoleRequest[] };
export type RunPolicy = 'host' | 'everyone';
export type TurnSettings = { turnSeconds: number; runPolicy: RunPolicy };
export type TurnEnd = 'commit' | 'pass' | 'expired' | 'away';
export type TurnState = {
  turnId: number;
  order: string[];
  active: string;
  startedAt: number;
  deadline?: number;
  baseHash: string;
  last?: TurnEnd;
};

export type CompetitorStatus = 'building' | 'evaluating' | 'finished' | 'forfeited';
export type Attempt = { runId: string; rev: number; won: boolean; parts: number; ticks: number };
export type Competitor = {
  participantId: string;
  status: CompetitorStatus;
  worldRev: number;
  attempts: number;
  best?: Attempt;
  last?: Attempt;
  shared?: boolean;
};
export type CompetitionSettings = { buildSeconds: number };
export type CompetitionState = {
  startRev: number;
  startHash: string;
  deadline?: number;
  competitors: Competitor[];
  pending: { participantId: string; rev: number; runId: string }[];
};
export type Standing = {
  participantId: string;
  place: number;
  won: boolean;
  parts?: number;
  ticks?: number;
  attempts: number;
};

export type ModeState = {
  v: typeof MODE_STATE_VERSION;
  mode: ModeId;
  roundId: number;
  phase: RoundPhase;
  level: number;
  seed: string;
  host?: string;
  players: Player[];
  roles?: RoleState;
  turnSettings: TurnSettings;
  turn?: TurnState;
  competitionSettings: CompetitionSettings;
  competition?: CompetitionState;
  results?: Standing[];
};

export function freeMode(level: number): ModeState {
  return {
    v: MODE_STATE_VERSION,
    mode: 'free',
    roundId: 0,
    phase: 'playing',
    level,
    seed: 'level:' + level,
    players: [],
    turnSettings: { turnSeconds: 0, runPolicy: 'everyone' },
    competitionSettings: { buildSeconds: 0 },
  };
}
