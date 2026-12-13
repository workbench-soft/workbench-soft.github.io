import type { PartTexts } from '../../../part-text-copy.ts';

export default {
  switchedBelt: ['Cinta conmutada', 'Empieza a moverse cuando llega una señal.'],
  switchedHamster: [
    'Rueda de hámster activada',
    'El hámster corre mientras la entrada está en HIGH y se para al instante con LOW.',
  ],
  switchedWheel: ['Rueda motriz conmutada', 'Empieza a girar cuando llega una señal.'],
  andGate: ['Puerta AND', 'Necesita señales de dos entradas distintas para activarse.'],
  orGate: ['Puerta OR', 'Se activa cuando cualquiera de sus dos entradas envía una señal.'],
  xorGate: ['Puerta XOR', 'Necesita dos entradas conectadas; activa solo cuando exactamente una está en HIGH.'],
  nandGate: ['Puerta NAND', 'Necesita dos entradas conectadas; activa salvo cuando ambas están en HIGH.'],
  norGate: ['Puerta NOR', 'Necesita dos entradas conectadas; activa solo cuando ambas están en LOW.'],
  notGate: ['Puerta NOT', 'Invierte la entrada conectada: encendida hasta que la entrada se enciende, luego apagada.'],
  gearTorqueLight: ['Engranaje motor ligero', 'Eje motorizado con objetivo de 3 rad/s y par limitado a 8 N m.'],
  gearTorqueHeavy: ['Engranaje motor de alto par', 'Eje motorizado con objetivo de 3 rad/s y par limitado a 240 N m.'],
  pulleyTorqueLight: ['Polea motriz ligera', 'Eje motorizado con objetivo de 3 rad/s y par limitado a 8 N m.'],
  pulleyTorqueHeavy: ['Polea motriz de alto par', 'Eje motorizado con objetivo de 3 rad/s y par limitado a 240 N m.'],
  lightFrictionClutch: [
    'Embrague de fricción ligero',
    'HIGH acopla hasta 4 N m por correa en el eje del embrague. El exceso de carga patina. LOW o sin cable suelta las correas y las cargas siguen por inercia.',
  ],
  heavyFrictionClutch: [
    'Embrague de fricción pesado',
    'HIGH acopla hasta 24 N m por correa en el eje del embrague. El exceso de carga patina. LOW o sin cable suelta las correas y las cargas siguen por inercia.',
  ],
} satisfies PartTexts;
