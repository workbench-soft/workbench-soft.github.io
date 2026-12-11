import type en from './en.ts';

export default {
  cannon: 'Cañón',
  toyGun: 'Pistola de juguete',
  springGlove: 'Guante de resorte',
  latchHammer: 'Martillo con pestillo',
  cannonDetail: 'Dispara una bala pesada cuando una llama toca el oído o llega una señal HIGH. Retrocede al disparar.',
  toyGunDetail: 'Dispara una canica cuando se tensa una cuerda atada al gatillo.',
  springGloveDetail: 'Golpea con HIGH y vuelve con LOW. Lo que golpea cuenta como alcanzado.',
  latchHammerDetail: 'Sujeto por un pestillo. Una señal HIGH lo suelta y golpea lo que hay debajo.',
  launchSpeed: 'Velocidad de salida',
  launchAngle: 'Elevación',
} satisfies typeof en;
