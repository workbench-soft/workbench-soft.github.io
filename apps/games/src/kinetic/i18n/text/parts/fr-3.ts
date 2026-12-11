import type { PartTexts } from '../../../part-text-copy.ts';

export default {
  pneumaticPiston: [
    'Piston pneumatique',
    'La pression de l’air pousse un piston de 10 cm² le long de son axe local droit, jusqu’à 150 px. Quand l’air s’évacue, le ressort le ramène.',
  ],
  pneumaticLift: [
    'Piston pneumatique large',
    'Un piston de 20 cm² avec 120 px de course et deux fois plus de force. Tourne-le vers le haut pour soulever une charge.',
  ],
  manualButton: [
    'Bouton d’impulsion',
    'Appuie pendant l’exécution ou la pause pour émettre une impulsion de six tics, puis revenir à LOW tout seul. Un nouvel appui relance l’impulsion.',
  ],
  offsetLever: ['Levier décentré', 'Un long bras droit tombe sous la gravité autour d’un axe à gauche.'],
  reverseOffsetLever: ['Levier décentré inversé', 'Un long bras gauche tombe autour d’un axe à droite.'],
  limitedHinge: ['Charnière limitée', 'Un bras articulé au débattement étroit, limité mécaniquement.'],
  rigidMount: ['Support rigide', 'Fixe une charge libre à ce support, à sa position et son angle relatifs actuels.'],
  rigidLift: [
    'Support de levage rigide',
    'Soude une charge libre au support motorisé pour la soulever sans mouvement relatif.',
  ],
  rackRail: [
    'Chariot à crémaillère',
    'Relie un pignon à côté de la crémaillère pour convertir la rotation en 120 pixels de course linéaire limitée.',
  ],
  slideCarriage: [
    'Chariot coulissant libre',
    'Glisse le long de son axe local droit sous la gravité ou des forces appliquées. Ne peut pas tourner.',
  ],
  linearPusher: [
    'Poussoir linéaire',
    'Pousse le long de son axe local droit, jusqu’à 150 pixels, avec une force moteur limitée.',
  ],
  liftingCarriage: [
    'Chariot de levage lourd',
    'Un actionneur linéaire plus lent et plus fort. Tourne-le vers le haut pour soulever.',
  ],
  reversibleWinch: [
    'Treuil réversible',
    'Relie un seul signal : HIGH enroule, LOW déroule, débranché bloque la bobine. Jusqu’à 180 px de câble en plus, plafonné à 480 px.',
  ],
  lightWinch: ['Treuil rapide', 'Enroule une corde à jusqu’à 100 px/s avec une force de traction maximale de 45 N.'],
  heavyWinch: ['Treuil lourd', 'Enroule une corde à jusqu’à 50 px/s avec une force de traction maximale de 160 N.'],
  liftingBlock: [
    'Palan à contrepoids',
    'Relie deux charges libres sous ses deux points. Une charge plus lourde peut soulever une plus légère, avec un rapport 1:1.',
  ],
  softSpring: [
    'Ancrage à ressort souple',
    'Relie-le à une charge libre. La longueur au repos est fixée à la connexion. La fréquence et l’amortissement règlent la compression et l’extension.',
  ],
  stiffSpring: [
    'Ancrage à ressort rigide',
    'Relie-le à une charge libre. La longueur au repos est fixée à la connexion. La fréquence et l’amortissement règlent la compression et l’extension.',
  ],
  dampedSpring: [
    'Ancrage de suspension amorti',
    'Relie-le à une charge libre. La longueur au repos est fixée à la connexion. La fréquence et l’amortissement règlent la compression et l’extension.',
  ],
  pressureSwitch: [
    'Plaque de pression · 2 kg',
    'Plaque de pression solide. HIGH tant que les corps dynamiques en contact pèsent au moins 2 kg ensemble.',
  ],
} satisfies PartTexts;
