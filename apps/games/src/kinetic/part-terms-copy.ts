import { defineCopy } from './i18n/define.ts';
import ru from './i18n/text/part-terms/ru.ts';
import de from './i18n/text/part-terms/de.ts';
import fr from './i18n/text/part-terms/fr.ts';
import es from './i18n/text/part-terms/es.ts';
import zh from './i18n/text/part-terms/zh.ts';
import ja from './i18n/text/part-terms/ja.ts';
import ko from './i18n/text/part-terms/ko.ts';
import nb from './i18n/text/part-terms/nb.ts';

// English mirrors the labels in the shared settings modules, which the Worker also reads.
const en = {
  parameters: {
    delayTicks: 'Delay (60 ticks = 1 second)',
    switchOn: 'Initial switch state',
    driveSpeed: 'Drive speed (rad/s)',
    driveTorque: 'Maximum torque (N m)',
    springFrequency: 'Spring frequency (Hz)',
    springDamping: 'Spring damping ratio',
    slideTravel: 'Maximum travel (px)',
    slideSpeed: 'Travel speed (px/s)',
    slideForce: 'Maximum force (N)',
    winchSpeed: 'Cable speed (px/s)',
    winchForce: 'Maximum pulling force (N)',
    winchMinimum: 'Minimum cable target (px)',
    clutchTorque: 'Maximum clutch torque per belt (N m)',
  },
  materials: {
    Brass: 'Brass',
    Wood: 'Wood',
    Glass: 'Glass',
    Steel: 'Steel',
    Rubber: 'Rubber',
    Cork: 'Cork',
    Iron: 'Iron',
    Brick: 'Brick',
    Foam: 'Foam',
    Ice: 'Ice',
    Felt: 'Felt',
  },
};

export type PartTerms = typeof en;

export const partTermsCopy = defineCopy('kinetic.part.terms', en, { ru, de, fr, es, zh, ja, ko, nb });

/** Inspector label of a part setting, or undefined for a setting without one here. */
export const parameterLabel = (key: string, locale?: string): string | undefined =>
  (partTermsCopy(locale).parameters as Record<string, string>)[key];

/** A catalogue material name in the shown language; unknown names stay as they are. */
export const materialName = (material: string, locale?: string): string =>
  (partTermsCopy(locale).materials as Record<string, string>)[material] ?? material;
