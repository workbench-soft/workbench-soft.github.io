import type { PartTexts } from '../../../part-text-copy.ts';

export default {
  beltClutch: [
    'Embrague de correa por señal',
    'Conecta correas y una entrada de señal. HIGH acopla las correas; LOW las suelta y las cargas siguen por inercia.',
  ],
  gearDrive: ['Engranaje motor', 'Eje motorizado. Conéctalo a rotores compatibles para transmitir par.'],
  gearSmall: ['Engranaje pequeño', 'Eje libre. Conéctalo a otro rotor compatible para transmitir el giro.'],
  gearLarge: ['Engranaje grande', 'Eje libre. Conéctalo a otro rotor compatible para transmitir el giro.'],
  pulleyDrive: ['Polea motriz', 'Eje motorizado. Conéctalo a rotores compatibles para transmitir par.'],
  pulleySmall: ['Polea pequeña', 'Eje libre. Conéctalo a otro rotor compatible para transmitir el giro.'],
  pulleyLarge: ['Polea grande', 'Eje libre. Conéctalo a otro rotor compatible para transmitir el giro.'],
  gearPinion: ['Piñón compacto (32 px)', 'Eje libre. Conéctalo a otro rotor compatible para transmitir el giro.'],
  gearGiant: [
    'Engranaje reductor grande (128 px)',
    'Eje libre. Conéctalo a otro rotor compatible para transmitir el giro.',
  ],
  pulleyCompact: ['Polea compacta (32 px)', 'Eje libre. Conéctalo a otro rotor compatible para transmitir el giro.'],
  pulleyGiant: [
    'Polea reductora grande (128 px)',
    'Eje libre. Conéctalo a otro rotor compatible para transmitir el giro.',
  ],
  switchedGear: ['Engranaje motor conmutado', 'Transmite par solo mientras su entrada eléctrica está encendida.'],
  switchedPulley: ['Polea motriz conmutada', 'Mueve una correa solo mientras su entrada eléctrica está encendida.'],
  flywheel: [
    'Volante de inercia',
    'Un rotor libre y pesado que guarda el impulso de giro. Conéctalo con una correa para mantener el movimiento durante una pausa del motor.',
  ],
  ratchetPulley: [
    'Polea de trinquete',
    'Gira en sentido antihorario. Una carga inversa la mueve como mucho un diente antes de que el trinquete la frene.',
  ],
} satisfies PartTexts;
