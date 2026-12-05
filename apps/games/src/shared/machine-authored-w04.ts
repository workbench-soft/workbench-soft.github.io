import { REPULSION_MISSIONS } from './machine-authored-repulsion.ts';
import { BALLOON_MISSIONS } from './machine-authored-balloon.ts';
import { PNEUMATIC_MISSIONS } from './machine-authored-pneumatics.ts';
import { BUTTON_MISSIONS } from './machine-authored-button.ts';

export const W04_MISSIONS = [...REPULSION_MISSIONS, ...BALLOON_MISSIONS, ...PNEUMATIC_MISSIONS, ...BUTTON_MISSIONS];
