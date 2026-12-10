import type { Lang } from './langs.ts';
import type { MissionText } from './machine-w04-mission-copy-training.ts';

/** G03 combined: glove, detonator and hammer topple a far domino. */
export const PUNCH_PRESS_DROP_TEXT: Record<Lang, MissionText> = {
  en: [
    'Punch, press, drop',
    'The first domino must land on the detonator, and the detonator must drop a hammer on the far domino.',
    'Glove at (200, 376) wired from the switch. Hammer at (700, 300) wired from the detonator.',
  ],
  ru: [
    'Удар, нажим, падение',
    'Первая доминошка должна упасть на детонатор, а детонатор должен уронить молоток на дальнюю доминошку.',
    'Перчатка в (200, 376) с проводом от выключателя. Молоток в (700, 300) с проводом от детонатора.',
  ],
  de: [
    'Schlag, Druck, Fall',
    'Der erste Dominostein muss auf dem Zünder landen, und der Zünder muss einen Hammer auf den fernen Stein fallen lassen.',
    'Handschuh bei (200, 376) vom Schalter verdrahtet. Hammer bei (700, 300) vom Zünder verdrahtet.',
  ],
  fr: [
    'Frappe, pression, chute',
    'Le premier domino doit tomber sur le détonateur, et le détonateur doit lâcher un marteau sur le domino lointain.',
    'Gant en (200, 376) relié à l’interrupteur. Marteau en (700, 300) relié au détonateur.',
  ],
  es: [
    'Golpe, presión, caída',
    'La primera ficha debe caer sobre el detonador, y el detonador debe soltar un martillo sobre la ficha lejana.',
    'Guante en (200, 376) conectado al interruptor. Martillo en (700, 300) conectado al detonador.',
  ],
  zh: [
    '一拳、一压、一落',
    '第一块骨牌要倒在起爆器上，起爆器再让锤子砸向远处的骨牌。',
    '拳套放在 (200, 376) 接开关。锤子放在 (700, 300) 接起爆器。',
  ],
  ja: [
    'パンチ、押して、落とす',
    '最初のドミノを起爆スイッチに倒し、起爆スイッチで遠くのドミノにハンマーを落とそう。',
    'グローブは (200, 376) でスイッチから配線。ハンマーは (700, 300) で起爆スイッチから配線。',
  ],
  ko: [
    '치고, 누르고, 떨어뜨리기',
    '첫 도미노가 기폭 장치 위로 쓰러져야 하고, 기폭 장치가 먼 도미노 위로 망치를 떨어뜨려야 합니다.',
    '글러브는 (200, 376)에 두고 스위치와 연결하세요. 망치는 (700, 300)에 두고 기폭 장치와 연결하세요.',
  ],
  nb: [
    'Slag, trykk, fall',
    'Den første dominobrikken må lande på tenneren, og tenneren må slippe en hammer på den fjerne brikken.',
    'Hanske på (200, 376) koblet fra bryteren. Hammer på (700, 300) koblet fra tenneren.',
  ],
};
