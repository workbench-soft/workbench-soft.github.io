import type { Lang } from '../langs.ts';
import type { WalledLine } from './text-types.ts';

export const TEXT_12: Record<Lang, WalledLine> = {
  en: [
    'Gates in order',
    'Gate 1 hangs in the air and gate 2 sits over the sink. The ball must pass them in order.',
    'A gate counts only when the ball centre passes through it.',
    'Launch the ball off the ramp high enough to cross gate 1 before it lands.',
  ],
  ru: [
    'Ворота по порядку',
    'Ворота 1 висят в воздухе, ворота 2 стоят над лункой. Шар должен пройти их по порядку.',
    'Ворота засчитываются, только когда через них проходит центр шара.',
    'Пусть шар слетит с рампы достаточно высоко, чтобы до приземления пройти ворота 1.',
  ],
  de: [
    'Tore der Reihe nach',
    'Tor 1 hängt in der Luft, Tor 2 sitzt über dem Loch. Die Kugel muss sie der Reihe nach passieren.',
    'Ein Tor zählt nur, wenn der Mittelpunkt der Kugel hindurchgeht.',
    'Lass die Kugel so hoch von der Rampe abheben, dass sie vor der Landung Tor 1 passiert.',
  ],
  fr: [
    'Portes dans l’ordre',
    'La porte 1 flotte en l’air et la porte 2 se trouve au-dessus du trou. La bille doit les passer dans l’ordre.',
    'Une porte ne compte que si le centre de la bille la traverse.',
    'Faites décoller la bille de la rampe assez haut pour franchir la porte 1 avant d’atterrir.',
  ],
  es: [
    'Puertas en orden',
    'La puerta 1 cuelga en el aire y la puerta 2 está sobre el hoyo. La bola debe pasarlas en orden.',
    'Una puerta solo cuenta si el centro de la bola pasa por ella.',
    'Haz que la bola salga de la rampa lo bastante alta para cruzar la puerta 1 antes de caer.',
  ],
  zh: [
    '按顺序过门',
    '1 号门悬在空中，2 号门在球洞上方。球必须按顺序穿过它们。',
    '只有球心穿过门时才算通过。',
    '让球从坡道飞得足够高，落地前先穿过 1 号门。',
  ],
  ja: [
    'ゲートを順番に',
    'ゲート 1 は空中に、ゲート 2 はホールの上にあります。ボールは順番に通る必要があります。',
    'ボールの中心が通ったときだけ、ゲートを通過したことになります。',
    'スロープからボールを高く飛ばし、着地前にゲート 1 を通します。',
  ],
  ko: [
    '순서대로 게이트',
    '게이트 1은 공중에, 게이트 2는 홀 위에 있습니다. 공은 순서대로 지나가야 합니다.',
    '공의 중심이 지나갈 때만 게이트를 통과한 것으로 칩니다.',
    '경사로에서 공을 충분히 높이 띄워 착지 전에 게이트 1을 지나게 하세요.',
  ],
  nb: [
    'Portene i rekkefølge',
    'Port 1 henger i lufta, og port 2 står over hullet. Kula må gjennom dem i rekkefølge.',
    'En port teller bare når midten av kula går gjennom den.',
    'La kula lette fra rampen høyt nok til å passere port 1 før den lander.',
  ],
};
