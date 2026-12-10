import { defineCopy, fill } from './i18n/define.ts';
import en from './i18n/text/fire-parts/en.ts';
import ru from './i18n/text/fire-parts/ru.ts';
import de from './i18n/text/fire-parts/de.ts';
import fr from './i18n/text/fire-parts/fr.ts';
import es from './i18n/text/fire-parts/es.ts';
import zh from './i18n/text/fire-parts/zh.ts';
import ja from './i18n/text/fire-parts/ja.ts';
import ko from './i18n/text/fire-parts/ko.ts';
import nb from './i18n/text/fire-parts/nb.ts';

// Names and inspector text for the G01 fire and blast parts.
export const fireCopy = defineCopy('kinetic.fire-parts', en, { ru, de, fr, es, zh, ja, ko, nb });

type FireKind = keyof typeof en & keyof typeof FIRE_DETAIL_KEYS;
const FIRE_DETAIL_KEYS = {
  candle: 'candleDetail',
  match: 'matchDetail',
  fuse: 'fuseDetail',
  flint: 'flintDetail',
  dynamite: 'dynamiteDetail',
  powderKeg: 'powderKegDetail',
  nitro: 'nitroDetail',
  rocket: 'rocketDetail',
  detonator: 'detonatorDetail',
  brickPanel: 'brickPanelDetail',
  plankWall: 'plankWallDetail',
} as const;

type Spec = { fire?: { role: string; radius?: number }; sensorMass?: number };

/** Library text of each fire part in one language, with radius and mass from the catalogue. */
export function fireDetails(parts: Record<FireKind, Spec>, locale?: string): Partial<Record<string, string>> {
  const copy = fireCopy(locale);
  const details: Partial<Record<string, string>> = {};
  for (const kind of Object.keys(FIRE_DETAIL_KEYS) as FireKind[]) {
    const spec = parts[kind];
    const radius = spec.fire && 'radius' in spec.fire ? (spec.fire.radius ?? '') : '';
    details[kind] = fill(copy[FIRE_DETAIL_KEYS[kind]], { radius, mass: spec.sensorMass ?? '' });
  }
  return details;
}
