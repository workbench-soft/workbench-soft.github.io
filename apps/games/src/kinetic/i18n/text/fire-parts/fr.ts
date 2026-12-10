import type en from './en.ts';

export default {
  candle: 'Bougie',
  match: 'Allumette',
  fuse: 'Mèche',
  flint: 'Silex',
  dynamite: 'Dynamite',
  powderKeg: 'Baril de poudre',
  nitro: 'Fiole de nitro',
  rocket: 'Fusée jouet',
  detonator: 'Détonateur à poignée',
  brickPanel: 'Panneau de briques',
  plankWall: 'Mur de planches',
  candleDetail: 'Brûle pendant toute la partie. Une pièce de feu qui touche la flamme 0,2 s prend feu.',
  matchDetail: 'S’allume quand elle heurte quelque chose de dur, puis s’éteint après 4 secondes.',
  fuseDetail: 'La flamme parcourt la mèche en 2,7 secondes et allume ce qui touche son extrémité.',
  flintDetail: 'Un choc fort fait jaillir une étincelle qui allume les pièces de feu à {radius} px.',
  dynamiteDetail:
    'Explose 1 seconde après l’allumage, ou tout de suite sur un signal HIGH. L’explosion pousse les pièces à {radius} px et casse la brique et le bois proches.',
  powderKegDetail: 'Explose une demi-seconde après l’allumage, avec un souffle de {radius} px.',
  nitroDetail: 'Explose sur un choc fort ou au contact du feu. À manier avec douceur.',
  rocketDetail: 'Une fois allumée, elle pousse dans l’axe de son nez pendant 1,5 seconde.',
  detonatorDetail: 'Envoie HIGH tant que {mass} kg ou plus appuient sur la poignée. Relie-le à la dynamite.',
  brickPanelDetail: 'Une forte explosion proche y perce un trou. Les autres coups la laissent debout.',
  plankWallDetail: 'Une explosion à portée la fait voler en éclats. Le feu seul la laisse intacte.',
} satisfies typeof en;
