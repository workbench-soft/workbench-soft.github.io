import type { PartTexts } from '../../../part-text-copy.ts';

export default {
  longPendulum: [
    'Pendule long',
    'Pend par une extrémité et se balance sous la gravité. Sa longueur et sa masse changent sa façon de pousser les charges proches.',
  ],
  heavyPendulum: [
    'Pendule lourd',
    'Pend par une extrémité et se balance sous la gravité. Sa longueur et sa masse changent sa façon de pousser les charges proches.',
  ],
  miniDomino: [
    'Mini-domino',
    'Une pièce libre qui transmet un choc. Sa hauteur change sa portée, et sa base change sa facilité à basculer.',
  ],
  narrowDomino: [
    'Domino étroit',
    'Une pièce libre qui transmet un choc. Sa hauteur change sa portée, et sa base change sa facilité à basculer.',
  ],
  broadDomino: [
    'Domino à base large',
    'Une pièce libre qui transmet un choc. Sa hauteur change sa portée, et sa base change sa facilité à basculer.',
  ],
  lowDomino: [
    'Domino bas',
    'Une pièce libre qui transmet un choc. Sa hauteur change sa portée, et sa base change sa facilité à basculer.',
  ],
  gripDomino: [
    'Domino adhérent',
    'Une pièce libre qui transmet un choc. Sa hauteur change sa portée, et sa base change sa facilité à basculer.',
  ],
  leadDomino: [
    'Domino lesté',
    'Une pièce libre qui transmet un choc. Sa hauteur change sa portée, et sa base change sa facilité à basculer.',
  ],
  impactPanel: [
    'Panneau d’impact',
    'Un choc sur le bras long fait basculer le panneau et envoie HIGH. La sortie s’efface quand le panneau revient.',
  ],
  rockerSwitch: [
    'Interrupteur à bascule lesté',
    'Un choc sur le bras long fait basculer le panneau et envoie HIGH. La sortie s’efface quand le panneau revient.',
  ],
  cyclingPusher: [
    'Poussoir cyclique',
    'L’actionneur limité s’inverse à chaque bout de course et recommence tant que l’atelier tourne.',
  ],
  cyclingLift: [
    'Élévateur cyclique',
    'La large plateforme de levage monte et redescend en boucle. Tourne-la vers le haut pour soulever des charges.',
  ],
  camDrive: ['Came à lobe', 'Le lobe en relief convertit la rotation en levée répétée quand il touche un suiveur.'],
  camFollower: [
    'Suiveur de came',
    'Un petit coulisseau libre. Monte-le au-dessus d’une came pour suivre le lobe et redescendre sous la gravité.',
  ],
  compactConveyor: [
    'Tapis roulant compact',
    'Déplace des charges légères au-dessus d’un petit vide sans prendre la place d’un tapis roulant complet.',
  ],
  ratioLift: [
    'Moufle double',
    'La charge de droite parcourt deux fois moins de distance que celle de gauche. Relie une charge à chaque point.',
  ],
  tripleLift: [
    'Moufle triple',
    'La charge de droite parcourt un tiers de la distance de celle de gauche. Prévois une chute de contrepoids plus longue pour la même levée.',
  ],
} satisfies PartTexts;
