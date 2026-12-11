import type { PartTexts } from '../../../part-text-copy.ts';

export default {
  grip: ['Piste adhérente', 'Une piste fixe à forte friction qui empêche de glisser.'],
  ice: ['Piste de glace', 'Une piste fixe à très faible friction pour glisser facilement.'],
  shortBeam: ['Poutre courte', 'Une plateforme fixe courte qui soutient les charges au-dessus d’un petit vide.'],
  longBeam: ['Poutre longue', 'Une plateforme fixe longue qui soutient les charges au-dessus d’un vide plus large.'],
  wall: ['Mur', 'Une haute barrière fixe qui bloque et redirige les charges en mouvement.'],
  ropeAnchor: [
    'Ancrage de corde',
    'Relie-le à une charge libre. La corde garde sa longueur maximale d’origine et ne pousse pas.',
  ],
  peg: ['Cheville en acier', 'Un petit obstacle fixe en acier qui redirige les charges en mouvement.'],
  post: ['Plot en caoutchouc', 'Un obstacle fixe en caoutchouc qui fait rebondir les charges en mouvement.'],
  trampoline: ['Trampoline', 'Une large surface fixe qui fait rebondir les charges qui la heurtent.'],
  cushion: ['Coussin d’impact', 'Une surface fixe qui rebondit très peu pour amortir un choc.'],
  hamster: ['Roue de hamster', 'Une roue motorisée qui tourne autour de son axe fixe pour déplacer les charges.'],
  reverseWheel: ['Roue inversée', 'Une roue motorisée qui tourne dans le sens opposé à la Roue motrice.'],
  fastWheel: ['Rouleau rapide', 'Un petit rouleau motorisé qui tourne plus vite que la Roue motrice.'],
  slowWheel: ['Rouleau de couple', 'Un grand rouleau motorisé qui tourne plus lentement que la Roue motrice.'],
  reverseArm: ['Bras inversé', 'Un bras motorisé qui tourne dans le sens opposé au Bras moteur.'],
  longArm: ['Bras à manivelle', 'Un long bras motorisé qui tourne lentement et balaie une zone plus large.'],
  spinner: ['Tourniquet', 'Un bras motorisé court qui tourne vite autour de son axe fixe.'],
  conveyor: ['Tapis roulant', 'Transporte les objets sur sa surface mobile.'],
  reverseBelt: ['Tapis inversé', 'Transporte les objets dans le sens opposé.'],
  magnet: ['Électroaimant', 'Attire les billes d’acier et les poids en fer proches.'],
  fan: ['Souffleur', 'Pousse vers l’avant les objets mobiles proches avec de l’air.'],
  lever: ['Levier à pivot', 'Tourne autour de son axe central fixe sous le poids des objets.'],
  seesaw: ['Longue bascule', 'Un levier équilibré plus long, avec un pivot central.'],
  steelMagnet: ['Aimant à acier', 'N’attire que les billes d’acier, jusqu’à 160 px et 100 N.'],
  ironMagnet: ['Aimant à fer', 'N’attire que les poids en fer, jusqu’à 280 px et 150 N.'],
  narrowFan: ['Souffleur étroit', 'Flux d’air concentré : 280 px, cône de 60°, jusqu’à 90 N.'],
  wideFan: ['Souffleur large', 'Flux d’air large : 160 px, cône de 120°, jusqu’à 65 N.'],
  precisionJet: ['Jet d’air de précision', 'Un long cône d’air de 40° porte jusqu’à 320 px et culmine à 95 N.'],
  gentleFan: ['Souffleur doux', 'Un flux d’air court et large porte à 120 px, avec jusqu’à 28 N.'],
  mixedMetalRepeller: [
    'Répulseur multimétal',
    'Repousse les billes d’acier et les poids en fer jusqu’à 190 px, avec jusqu’à 110 N.',
  ],
  switchedSteelMagnet: ['Aimant à acier commandé', 'Aimant pour l’acier seul, actif quand son entrée est HIGH.'],
  switchedNarrowFan: ['Souffleur étroit commandé', 'Flux d’air concentré, actif quand son entrée est HIGH.'],
  steelRepeller: [
    'Répulseur à acier',
    'Ne repousse que les billes d’acier, jusqu’à 160 px et 100 N. Les flèches vers l’extérieur montrent le sens de la force.',
  ],
  ironRepeller: [
    'Répulseur à fer',
    'Ne repousse que les poids en fer, jusqu’à 280 px et 150 N. Les autres matériaux ne sont pas touchés.',
  ],
  switchedSteelRepeller: [
    'Répulseur à acier commandé',
    'Repousse les billes d’acier tant que son entrée est HIGH. En LOW ou débranché, le champ s’éteint.',
  ],
  switchedIronRepeller: [
    'Répulseur à fer commandé',
    'Repousse les poids en fer tant que son entrée est HIGH. En LOW ou débranché, le champ s’éteint.',
  ],
  balloon: [
    'Ballon',
    'Monte avec 12 N de portance. La résistance de l’air limite sa vitesse. Une charge légère reliée par ressort monte avec lui, une charge lourde le tire vers le bas.',
  ],
  airCompressor: [
    'Compresseur d’air',
    'Alimentation en air régulée à 120 kPa. Relie la Sortie d’air à une valve ou un vérin avec un tuyau.',
  ],
  strongCompressor: [
    'Compresseur haute pression',
    'Alimentation régulée à 240 kPa qui double la force des vérins. Quatre tuyaux sortants au plus.',
  ],
  airValve: [
    'Valve d’air à purge',
    'HIGH relie l’Entrée d’air à la Sortie d’air. En LOW ou sans fil, l’alimentation se ferme et la pression en aval s’évacue.',
  ],
} satisfies PartTexts;
