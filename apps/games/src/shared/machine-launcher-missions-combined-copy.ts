import type { Lang } from './langs.ts';
import type { MissionText } from './machine-w04-mission-copy-training.ts';

/** G02 combined: a candle, a fuse and a cannon that topples a far domino. */
export const FUSE_CANNON_TEXT: Record<Lang, MissionText> = {
  en: [
    'Slow fuse, loud cannon',
    'The candle is far from where the cannon must stand. Carry the flame along a fuse and let the cannon topple the domino.',
    'Lay the fuse from the candle at (275, 408) and put the cannon at its far end at (389, 396).',
  ],
  ru: [
    'Долгий фитиль, громкая пушка',
    'Свеча далеко от места для пушки. Проведи огонь по фитилю, и пусть пушка свалит доминошку.',
    'Положи фитиль от свечи в (275, 408), а пушку поставь у его дальнего конца в (389, 396).',
  ],
  de: [
    'Lange Lunte, laute Kanone',
    'Die Kerze steht weit weg von der Kanone. Trag die Flamme über eine Lunte und lass die Kanone den Dominostein umwerfen.',
    'Leg die Lunte von der Kerze bei (275, 408) und stell die Kanone an ihr Ende bei (389, 396).',
  ],
  fr: [
    'Longue mèche, gros canon',
    'La bougie est loin de la place du canon. Porte la flamme le long d’une mèche et laisse le canon renverser le domino.',
    'Pose la mèche depuis la bougie en (275, 408) et le canon à son autre bout en (389, 396).',
  ],
  es: [
    'Mecha lenta, cañón ruidoso',
    'La vela está lejos del sitio del cañón. Lleva la llama por una mecha y deja que el cañón tumbe la ficha.',
    'Tiende la mecha desde la vela en (275, 408) y pon el cañón en su otro extremo en (389, 396).',
  ],
  zh: [
    '慢引线，响大炮',
    '蜡烛离大炮的位置很远。用引线把火传过去，让大炮打倒多米诺骨牌。',
    '从蜡烛处在 (275, 408) 铺好引线，再把大炮放在它的另一端 (389, 396)。',
  ],
  ja: [
    'ゆっくり導火線、大きな大砲',
    'ろうそくは大砲の場所から遠い。導火線で火を運び、大砲でドミノを倒そう。',
    'ろうそくから (275, 408) に導火線を置き、反対の端の (389, 396) に大砲を置こう。',
  ],
  ko: [
    '느린 도화선, 큰 대포',
    '촛불이 대포 자리에서 멉니다. 도화선으로 불을 옮기고 대포로 도미노를 쓰러뜨리세요.',
    '촛불에서 (275, 408)에 도화선을 놓고 반대쪽 끝 (389, 396)에 대포를 놓으세요.',
  ],
  nb: [
    'Lang lunte, høyt kanon',
    'Lyset står langt fra plassen til kanonen. Før flammen langs en lunte og la kanonen velte dominobrikken.',
    'Legg lunta fra lyset på (275, 408) og sett kanonen ved den andre enden på (389, 396).',
  ],
};
