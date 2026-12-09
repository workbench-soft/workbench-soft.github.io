import {
  BUILD_SECONDS,
  MODE_IDS,
  TURN_SECONDS,
  type ModeId,
  type RunPolicy,
  type Specialty,
} from './machine-mode-types.ts';
import { isSpecialty, validSpecialties } from './machine-mode-roles.ts';

export const MODE_COMMANDS = [
  'mode-sync',
  'mode-select',
  'mode-ready',
  'mode-start',
  'mode-end',
  'mode-round',
  'mode-wake',
  'role-set',
  'role-claim',
  'role-request',
  'turn-pass',
  'comp-attempt',
  'comp-finish',
  'comp-forfeit',
  'comp-share',
] as const;
export type ModeCommandType = (typeof MODE_COMMANDS)[number];
export type ModeCommand =
  | { t: 'mode-sync' | 'mode-start' | 'mode-end' | 'mode-wake' }
  | { t: 'comp-attempt' | 'comp-finish' | 'comp-forfeit' | 'comp-share' }
  | { t: 'mode-select'; mode: ModeId; turnSeconds: number; runPolicy: RunPolicy; buildSeconds: number }
  | { t: 'mode-ready'; ready: boolean }
  | { t: 'mode-round'; rematch: boolean }
  | { t: 'role-set'; participantId: string; specialties: Specialty[] }
  | { t: 'role-claim' | 'role-request'; specialty: Specialty }
  | { t: 'turn-pass'; turnId: number };

export const NOTICE_CODES = [
  'host-only',
  'not-player',
  'not-ready',
  'phase',
  'role-mechanic',
  'role-electrician',
  'role-operator',
  'role-taken',
  'not-your-turn',
  'stale-turn',
  'run-policy',
  'competition-locked',
  'history-blocked',
  'queued',
  'invalid',
] as const;
export type ModeNoticeCode = (typeof NOTICE_CODES)[number];
export type ModeNotice = { t: 'mode-notice'; code: ModeNoticeCode };

export const isModeCommandType = (value: unknown): value is ModeCommandType =>
  MODE_COMMANDS.includes(value as ModeCommandType);
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;

export function parseModeCommand(value: unknown): ModeCommand | undefined {
  if (!value || typeof value !== 'object') return;
  const msg = value as Record<string, unknown>;
  if (!isModeCommandType(msg.t)) return;
  switch (msg.t) {
    case 'mode-select': {
      const { mode, turnSeconds = 0, runPolicy = 'everyone', buildSeconds = 0 } = msg;
      if (!MODE_IDS.includes(mode as ModeId)) return;
      if (!TURN_SECONDS.includes(turnSeconds as 0) || !BUILD_SECONDS.includes(buildSeconds as 0)) return;
      if (runPolicy !== 'host' && runPolicy !== 'everyone') return;
      return {
        t: msg.t,
        mode: mode as ModeId,
        turnSeconds: turnSeconds as number,
        runPolicy,
        buildSeconds: buildSeconds as number,
      };
    }
    case 'mode-ready':
      return typeof msg.ready === 'boolean' ? { t: msg.t, ready: msg.ready } : undefined;
    case 'mode-round':
      return typeof msg.rematch === 'boolean' ? { t: msg.t, rematch: msg.rematch } : undefined;
    case 'role-set':
      return typeof msg.participantId === 'string' && uuid.test(msg.participantId) && validSpecialties(msg.specialties)
        ? { t: msg.t, participantId: msg.participantId, specialties: msg.specialties }
        : undefined;
    case 'role-claim':
    case 'role-request':
      return isSpecialty(msg.specialty) ? { t: msg.t, specialty: msg.specialty } : undefined;
    case 'turn-pass':
      return Number.isSafeInteger(msg.turnId) && (msg.turnId as number) > 0
        ? { t: msg.t, turnId: msg.turnId as number }
        : undefined;
    default:
      return { t: msg.t } as ModeCommand;
  }
}
