import type { Lang } from './langs.ts';
import type { MissionText } from './machine-w04-mission-copy-training.ts';

/** Weak gravity and dense air together lift a steel bearing; either one alone can't. */
export const MOON_BALLOON_TEXT: Record<Lang, MissionText> = {
  en: [
    'Moon-base balloon',
    'Gravity is 0.4 g and the air is 1.6 times as dense. Together they let a balloon lift the steel bearing.',
    'Place the balloon at (480, 230), then connect it to the steel bearing.',
  ],
  ru: [
    'Шар на лунной базе',
    'Гравитация 0,4 g, воздух плотнее в 1,6 раза. Вместе они позволяют шару поднять стальной подшипник.',
    'Поставьте воздушный шар в точку (480, 230) и соедините его со стальным подшипником.',
  ],
  de: [
    'Ballon auf der Mondbasis',
    'Die Schwerkraft beträgt 0,4 g, die Luft ist 1,6-mal so dicht. Zusammen kann ein Ballon das Stahllager heben.',
    'Setzen Sie den Ballon auf (480, 230) und verbinden Sie ihn mit dem Stahllager.',
  ],
  fr: [
    'Ballon de la base lunaire',
    'La gravité vaut 0,4 g et l’air est 1,6 fois plus dense. Ensemble, ils permettent à un ballon de soulever la bille d’acier.',
    'Placez le ballon en (480, 230), puis reliez-le à la bille d’acier.',
  ],
  es: [
    'Globo en la base lunar',
    'La gravedad es de 0,4 g y el aire es 1,6 veces más denso. Juntos permiten que un globo levante el rodamiento de acero.',
    'Coloca el globo en (480, 230) y conéctalo al rodamiento de acero.',
  ],
  zh: [
    '月球基地的气球',
    '重力为 0.4 g，空气密度是平时的 1.6 倍。两者合力让气球能提起钢珠。',
    '把气球放在 (480, 230)，再把它连到钢珠上。',
  ],
  ja: [
    '月面基地の気球',
    '重力は 0.4 g、空気は 1.6 倍の密度です。この二つがそろうと気球で鋼の玉を持ち上げられます。',
    '気球を (480, 230) に置き、鋼の玉につなぎます。',
  ],
  ko: [
    '달 기지의 풍선',
    '중력은 0.4 g이고 공기는 1.6배 짙습니다. 둘이 함께라면 풍선이 강철 베어링을 들어 올립니다.',
    '풍선을 (480, 230)에 놓고 강철 베어링과 연결하세요.',
  ],
  nb: [
    'Ballong på månebasen',
    'Tyngdekraften er 0,4 g, og lufta er 1,6 ganger så tett. Sammen lar de en ballong løfte stållageret.',
    'Sett ballongen på (480, 230), og koble den til stållageret.',
  ],
};
