import { payload, structure, type PartSpec } from './machine-materials.ts';
import { launcherCopy } from '../kinetic/launcher-copy.ts';

const en = launcherCopy('en');

// G02 launchers and G03 strikers (#1637). Toy props in the cartoon style:
// they push, pop and knock things over; no part of them is a weapon.
export const LAUNCHER_PARTS = {
  cannon: {
    ...payload(en.cannon, 72, 30, '#5f6671', false, 3, 0.6),
    category: 'Power',
    signal: 'actuator',
    launcher: { trigger: 'fire', shot: 'steel', speed: 520, angle: 20, recoil: 3 },
    detail: en.cannonDetail,
  },
  toyGun: {
    ...structure(en.toyGun, 64, 24, '#e98a4f', 0.6, 0.1),
    category: 'Power',
    ropeSlack: 40,
    launcher: { trigger: 'rope', shot: 'marble', speed: 520, angle: 0, recoil: 0 },
    detail: en.toyGunDetail,
  },
  springGlove: {
    ...payload(en.springGlove, 34, 64, '#d9534f', false, 1, 0.4),
    category: 'Power',
    signal: 'actuator',
    slide: { travel: 120, speed: 300, force: 200 },
    strike: true,
    detail: en.springGloveDetail,
  },
  latchHammer: {
    ...payload(en.latchHammer, 120, 18, '#9a7b5b', false, 2, 0.4),
    category: 'Power',
    pivot: true,
    pivotOffset: -50,
    pivotTravel: { min: 0, max: 2.4 },
    releaseLatch: true,
    signal: 'actuator',
    massOffsetX: 45,
    strike: true,
    detail: en.latchHammerDetail,
  },
} as const satisfies Record<string, PartSpec>;
