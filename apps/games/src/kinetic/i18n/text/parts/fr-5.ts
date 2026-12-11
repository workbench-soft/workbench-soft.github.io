import type { PartTexts } from '../../../part-text-copy.ts';

export default {
  switchedBelt: ['Tapis commandé', 'Se met en marche à l’arrivée d’un signal.'],
  switchedHamster: [
    'Roue de hamster déclenchée',
    'Le hamster court tant que son entrée est HIGH et s’arrête aussitôt à LOW.',
  ],
  switchedWheel: ['Roue motrice commandée', 'Se met à tourner à l’arrivée d’un signal.'],
  andGate: ['Porte AND', 'Exige des signaux sur deux entrées différentes avant de s’activer.'],
  orGate: ['Porte OR', 'S’active dès que l’une de ses deux entrées au plus envoie un signal.'],
  xorGate: ['Porte XOR', 'Exige deux entrées connectées. Active seulement quand une seule est HIGH.'],
  nandGate: ['Porte NAND', 'Exige deux entrées connectées. Active sauf si les deux sont HIGH.'],
  norGate: ['Porte NOR', 'Exige deux entrées connectées. Active seulement quand les deux sont LOW.'],
  notGate: ['Porte NOT', 'Inverse une entrée connectée : allumée jusqu’à ce que l’entrée s’allume, puis éteinte.'],
  gearTorqueLight: ['Engrenage moteur léger', 'Axe motorisé visant 3 rad/s, avec un couple limité à 8 N m.'],
  gearTorqueHeavy: ['Engrenage moteur à fort couple', 'Axe motorisé visant 3 rad/s, avec un couple limité à 240 N m.'],
  pulleyTorqueLight: ['Poulie motrice légère', 'Axe motorisé visant 3 rad/s, avec un couple limité à 8 N m.'],
  pulleyTorqueHeavy: ['Poulie motrice à fort couple', 'Axe motorisé visant 3 rad/s, avec un couple limité à 240 N m.'],
  lightFrictionClutch: [
    'Embrayage à friction léger',
    'HIGH engage jusqu’à 4 N m par courroie sur l’arbre de l’embrayage. L’excès de charge patine. LOW ou une entrée débranchée libère les courroies, et les charges continuent sur leur élan.',
  ],
  heavyFrictionClutch: [
    'Embrayage à friction lourd',
    'HIGH engage jusqu’à 24 N m par courroie sur l’arbre de l’embrayage. L’excès de charge patine. LOW ou une entrée débranchée libère les courroies, et les charges continuent sur leur élan.',
  ],
} satisfies PartTexts;
