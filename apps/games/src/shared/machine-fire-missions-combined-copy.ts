import type { Lang } from './langs.ts';
import type { MissionText } from './machine-w04-mission-copy-training.ts';

/** G01 combined: a weight strikes flint, the spark fires a powder keg, the blast lights the rocket. */
export const SPARK_RELAY_TEXT: Record<Lang, MissionText> = {
  en: [
    'Spark relay',
    'A weight will strike the flint. Turn its spark into a blast that lights the toy rocket and sends it to the high receiver.',
    'Place the powder keg between the flint and the rocket at (390, 385), close enough for the spark.',
  ],
  ru: [
    'Эстафета искры',
    'Груз ударит по кремню. Превратите искру во взрыв, который подожжёт игрушечную ракету и отправит её в верхний приёмник.',
    'Поставьте бочку с порохом между кремнём и ракетой в точку (390, 385), чтобы до неё долетела искра.',
  ],
  de: [
    'Funkenstaffel',
    'Ein Gewicht schlägt auf den Feuerstein. Mach aus dem Funken eine Explosion, die die Rakete zündet und zum oberen Empfänger schickt.',
    'Stelle das Pulverfass zwischen Feuerstein und Rakete auf (390, 385), nah genug für den Funken.',
  ],
  fr: [
    'Relais d’étincelle',
    'Un poids va frapper le silex. Transforme l’étincelle en explosion qui allume la fusée et l’envoie au réceptacle du haut.',
    'Place le baril de poudre entre le silex et la fusée en (390, 385), assez près pour l’étincelle.',
  ],
  es: [
    'Relevo de chispa',
    'Un peso golpeará el pedernal. Convierte su chispa en una explosión que encienda el cohete y lo mande al receptor alto.',
    'Coloca el barril de pólvora entre el pedernal y el cohete en (390, 385), lo bastante cerca para la chispa.',
  ],
  zh: [
    '火花接力',
    '重物会砸到燧石上。把火花变成一次爆炸，点燃玩具火箭，把它送进高处的接收器。',
    '把火药桶放在燧石和火箭之间的 (390, 385)，离火花够近。',
  ],
  ja: [
    '火花リレー',
    'おもりが火打ち石を打ちます。その火花を爆発に変えて、おもちゃのロケットに火をつけ、高い受け口へ飛ばそう。',
    '火打ち石とロケットの間 (390, 385) に、火花が届くよう火薬だるを置こう。',
  ],
  ko: [
    '불똥 릴레이',
    '추가 부싯돌을 칩니다. 불똥을 폭발로 바꿔 장난감 로켓에 불을 붙이고 높은 받침대로 보내세요.',
    '부싯돌과 로켓 사이 (390, 385)에 불똥이 닿도록 화약통을 두세요.',
  ],
  nb: [
    'Gnistestafett',
    'Et lodd slår ned på flintesteinen. Gjør gnisten om til et smell som tenner leketøysraketten og sender den til den høye mottakeren.',
    'Sett kruttønna mellom flintesteinen og raketten på (390, 385), nær nok for gnisten.',
  ],
};
