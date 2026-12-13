import { defineCopy } from './i18n/define.ts';
import ru from './i18n/text/part-motion/ru.ts';
import de from './i18n/text/part-motion/de.ts';
import fr from './i18n/text/part-motion/fr.ts';
import es from './i18n/text/part-motion/es.ts';
import zh from './i18n/text/part-motion/zh.ts';
import ja from './i18n/text/part-motion/ja.ts';
import ko from './i18n/text/part-motion/ko.ts';
import nb from './i18n/text/part-motion/nb.ts';

const en = {
  locked: '{name} (locked)',
  size: '{w} × {h} px',
  buoyant: 'Buoyant · {lift} N lift · {drag} N/(m/s) drag · {max} N force limit',
  spring: 'Spring ({frequency} Hz, damping {damping})',
  rigidLift: 'Rigid lift · {travel} px travel',
  bracket: 'Rigid mounting bracket',
  rack: 'Rack · pinion-driven, 120 px travel',
  cycling: 'Cycling slide',
  powered: 'Powered slide',
  free: 'Free slide',
  slide: '{motion} ({travel} px travel)',
  frictionClutch: 'Friction clutch · {torque} N m per belt at clutch shaft · HIGH engages, LOW releases',
  clutch: 'Clutch · high engages, low releases',
  drive: 'Drive ({speed} rad/s, {torque} N m maximum)',
  pivoting: 'Pivoting',
  motor: 'Motor-driven',
  sensor: 'Sensor',
  button: 'Pulse button · 6 ticks (0.1 s) · automatic release',
  springPlate: 'Spring plate · {travel} px travel · {frequency} Hz',
  oneWay: 'One-way support · cargo passes through the unmarked side',
  massLeft: 'Dynamic · centre of mass {offset} px left',
  massRight: 'Dynamic · centre of mass {offset} px right',
  fixed: 'Fixed',
  dynamic: 'Dynamic',
};

export type PartMotionText = typeof en;

/** Inspector movement summary for the selected part, plus its list label and size. */
export const partMotionCopy = defineCopy('part.motion', en, { ru, de, fr, es, zh, ja, ko, nb });
