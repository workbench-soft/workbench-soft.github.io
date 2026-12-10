import { payload, structure, type PartSpec } from './machine-materials.ts';
import type { FireProfile } from './machine-fire-profile.ts';
import { fill } from '../kinetic/i18n/define.ts';
import { fireCopy } from '../kinetic/fire-copy.ts';

const en = fireCopy('en');
const fiery = (base: PartSpec, fire: FireProfile, detail: string, extra: Partial<PartSpec> = {}): PartSpec => ({
  ...base,
  category: 'Power',
  fire,
  detail,
  ...extra,
});
const flint = { role: 'flint', strike: 0.9, radius: 80 } as const;
const dynamite = { role: 'charge', fuseTicks: 60, radius: 150, impulse: 14 } as const;
const keg = { role: 'charge', fuseTicks: 30, radius: 230, impulse: 22 } as const;

// G01 fire and blasts (#1637). Our own cartoon props: no blood, only soot and splinters.
export const FIRE_PARTS = {
  candle: fiery(structure(en.candle, 14, 40, '#f1e4c2', 0.5, 0.05), { role: 'candle' }, en.candleDetail),
  match: fiery(
    payload(en.match, 44, 8, '#d9b48a', false, 0.6, 0.1),
    { role: 'match', strike: 0.9, burnTicks: 240 },
    en.matchDetail,
  ),
  fuse: fiery(structure(en.fuse, 160, 6, '#c9b089', 0.5, 0), { role: 'fuse', burnTicks: 160 }, en.fuseDetail),
  flint: fiery(structure(en.flint, 44, 22, '#8f969e', 0.7, 0.2), flint, fill(en.flintDetail, flint)),
  dynamite: fiery(
    payload(en.dynamite, 46, 18, '#d8534e', false, 1.2, 0.05),
    dynamite,
    fill(en.dynamiteDetail, dynamite),
    { signal: 'actuator' },
  ),
  powderKeg: fiery(payload(en.powderKeg, 44, 52, '#8a5a3c', false, 1.4, 0.05), keg, fill(en.powderKegDetail, keg)),
  nitro: fiery(
    payload(en.nitro, 24, 34, '#9fe07a', false, 0.9, 0.1),
    { role: 'charge', fuseTicks: 0, radius: 120, impulse: 12, shock: 2 },
    en.nitroDetail,
  ),
  rocket: fiery(
    payload(en.rocket, 18, 58, '#e8e3ef', false, 0.6, 0.05),
    { role: 'rocket', thrust: 9, burnTicks: 90 },
    en.rocketDetail,
  ),
  detonator: {
    ...structure(en.detonator, 52, 30, '#c8763e', 0.6, 0),
    category: 'Power',
    signal: 'sensor',
    sensorMode: 'pressure',
    sensorMass: 0.3,
    detail: fill(en.detonatorDetail, { mass: 0.3 }),
  } as PartSpec,
  brickPanel: {
    ...structure(en.brickPanel, 24, 120, '#b4664f', 0.7, 0.05),
    breakable: 'brick',
    detail: en.brickPanelDetail,
  } as PartSpec,
  plankWall: {
    ...structure(en.plankWall, 18, 120, '#c99a66', 0.6, 0.1),
    breakable: 'wood',
    detail: en.plankWallDetail,
  } as PartSpec,
} as const satisfies Record<string, PartSpec>;
