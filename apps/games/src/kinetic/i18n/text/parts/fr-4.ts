import type { PartTexts } from '../../../part-text-copy.ts';

export default {
  limitSwitch: ['Fin de course', 'Interrupteur solide. HIGH tant qu’un corps physique en mouvement appuie dessus.'],
  adjustableTimer: [
    'Minuterie réglable',
    'Règle un délai de 1 à 600 tics de simulation dans l’inspecteur avant de lancer.',
  ],
  manualSwitch: [
    'Interrupteur manuel',
    'Règle l’état initial en mode édition, ou change l’interrupteur en direct pendant l’exécution, dans l’inspecteur.',
  ],
  relay: ['Relais · 0 s', 'Transmet aussitôt une entrée connectée. S’éteint quand l’entrée passe à LOW.'],
  timerFast: [
    'Minuterie · 0,1 s',
    'Exige une entrée HIGH continue pendant 0,1 seconde. Se réinitialise aussitôt à LOW.',
  ],
  timerSecond: ['Minuterie · 1 s', 'Exige une entrée HIGH continue pendant 1 seconde. Se réinitialise aussitôt à LOW.'],
  timerLong: ['Minuterie · 2 s', 'Exige une entrée HIGH continue pendant 2 secondes. Se réinitialise aussitôt à LOW.'],
  setResetLatch: [
    'Loquet SET/RESET',
    'Relie SET et RESET séparément. Démarre à LOW et garde son état quand les deux sont LOW. RESET l’emporte si les deux sont HIGH.',
  ],
  tickRegister: [
    'Registre de tic',
    'Sort l’entrée lue au tic précédent. Démarre à LOW. Une boucle de retour ne passe que par un registre.',
  ],
  clock: ['Horloge · 1 Hz', 'Génère un signal carré : 0,5 s à HIGH puis 0,5 s à LOW.'],
  edgeDetector: ['Détecteur de front montant', 'HIGH pendant un tic de simulation à chaque front montant.'],
  pulseGenerator: [
    'Impulsion · 0,1 s',
    'Génère une impulsion de six tics à chaque front montant. Un nouveau déclenchement prolonge l’impulsion.',
  ],
  toggleLatch: [
    'Loquet alterné',
    'Démarre à LOW et change d’état une fois par front montant. La réinitialisation vide le loquet.',
  ],
  counterThree: [
    'Compteur · 3',
    'Compte les fronts montants et reste HIGH après le troisième, jusqu’à la réinitialisation.',
  ],
  debounce: ['Anti-rebond · 0,1 s', 'Exige six lectures de suite de la nouvelle entrée avant de changer la sortie.'],
  sensor: ['Capteur optique', 'S’active et le reste quand un objet mobile traverse son faisceau.'],
  contactSensor: [
    'Capteur de contact momentané',
    'Envoie un signal seulement tant qu’au moins un objet mobile chevauche sa zone de détection.',
  ],
  timer: ['Relais temporisé · 0,35 s', 'Transmet un signal électrique entrant après 0,35 seconde.'],
  switchedFan: ['Souffleur commandé', 'Souffle seulement après avoir reçu un signal.'],
  switchedMagnet: ['Aimant commandé', 'Attire le fer et l’acier seulement quand il est alimenté.'],
} satisfies PartTexts;
