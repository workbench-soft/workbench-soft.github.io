import type { KineticLang } from './i18n/lang.ts';
import type { Blueprint, Kind } from '../shared/machine.ts';
import type { MachinePhase } from '../shared/machine-phase.ts';

/** The guide follows every language Kinetic ships. */
export type TutorialLanguage = KineticLang;
export type TutorialDestination = { kind: 'room' | 'draft'; id: string };
export type TutorialPlatform = { id: string; x: number; y: number; a: number };
export type TutorialOutcome = 'done' | 'skipped';

export type TutorialRecord = {
  schemaVersion: 1;
  room: string;
  language: TutorialLanguage;
  active: boolean;
  index: number;
  achieved: boolean;
  outcomes: TutorialOutcome[];
  platform?: TutorialPlatform;
  resetArmed?: boolean;
  returnTo?: TutorialDestination;
};

export type TutorialObservation = {
  room: string;
  connected: boolean;
  committed: boolean;
  level: number;
  phase: MachinePhase;
  design: Blueprint;
  placement: Kind | null;
  signals: ReadonlySet<string>;
  invitationRoom?: string;
};
