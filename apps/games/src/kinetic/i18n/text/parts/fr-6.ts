import type { PartTexts } from '../../../part-text-copy.ts';

export default {
  beltClutch: [
    'Embrayage de courroie à signal',
    'Relie des courroies et une entrée de signal. HIGH engage les courroies, LOW les libère et les charges continuent sur leur élan.',
  ],
  gearDrive: ['Engrenage moteur', 'Axe motorisé. Relie-le à des rotors compatibles pour transmettre le couple.'],
  gearSmall: ['Petit engrenage', 'Axe libre. Relie-le à un autre rotor compatible pour transmettre la rotation.'],
  gearLarge: ['Grand engrenage', 'Axe libre. Relie-le à un autre rotor compatible pour transmettre la rotation.'],
  pulleyDrive: ['Poulie motrice', 'Axe motorisé. Relie-la à des rotors compatibles pour transmettre le couple.'],
  pulleySmall: ['Petite poulie', 'Axe libre. Relie-la à un autre rotor compatible pour transmettre la rotation.'],
  pulleyLarge: ['Grande poulie', 'Axe libre. Relie-la à un autre rotor compatible pour transmettre la rotation.'],
  gearPinion: [
    'Pignon compact (32 px)',
    'Axe libre. Relie-le à un autre rotor compatible pour transmettre la rotation.',
  ],
  gearGiant: [
    'Grand réducteur (128 px)',
    'Axe libre. Relie-le à un autre rotor compatible pour transmettre la rotation.',
  ],
  pulleyCompact: [
    'Poulie compacte (32 px)',
    'Axe libre. Relie-la à un autre rotor compatible pour transmettre la rotation.',
  ],
  pulleyGiant: [
    'Grande poulie réductrice (128 px)',
    'Axe libre. Relie-la à un autre rotor compatible pour transmettre la rotation.',
  ],
  switchedGear: [
    'Engrenage moteur commandé',
    'Transmet le couple seulement tant que son entrée électrique est active.',
  ],
  switchedPulley: [
    'Poulie motrice commandée',
    'Entraîne une courroie seulement tant que son entrée électrique est active.',
  ],
  flywheel: [
    'Volant d’inertie',
    'Un rotor libre et lourd qui stocke le moment cinétique. Relie-le par courroie pour garder le mouvement pendant une pause de l’entraînement.',
  ],
  ratchetPulley: [
    'Poulie à cliquet',
    'Tourne dans le sens antihoraire. Une charge inverse prend au plus une dent avant que le cliquet ne bloque.',
  ],
} satisfies PartTexts;
