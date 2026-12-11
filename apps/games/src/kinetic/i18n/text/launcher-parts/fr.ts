import type en from './en.ts';

export default {
  cannon: 'Canon',
  toyGun: 'Pistolet jouet',
  springGlove: 'Gant à ressort',
  latchHammer: 'Marteau à loquet',
  cannonDetail: 'Tire un boulet lourd quand une flamme touche la lumière ou qu’un signal HIGH arrive. Recule au tir.',
  toyGunDetail: 'Tire une bille quand une corde attachée à la détente se tend.',
  springGloveDetail: 'Frappe sur HIGH et revient sur LOW. Ce qu’il frappe compte comme touché.',
  latchHammerDetail: 'Tenu par un loquet. Un signal HIGH le libère et il frappe ce qui est dessous.',
  launchSpeed: 'Vitesse de sortie',
  launchAngle: 'Hausse',
} satisfies typeof en;
