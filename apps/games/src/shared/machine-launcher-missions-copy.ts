import type { Lang } from './langs.ts';
import type { MissionText } from './machine-w04-mission-copy-training.ts';

/** G02 lesson: a candle at the touch-hole fires the cannon. */
export const CANNON_LESSON_TEXT: Record<Lang, MissionText> = {
  en: [
    'Light the cannon',
    'A domino stands far across the floor. Set the cannon so the candle touches its touch-hole and let the ball fly.',
    'Put the cannon right against the candle at (242, 396).',
  ],
  ru: [
    'Зажги пушку',
    'Далеко на полу стоит доминошка. Поставь пушку так, чтобы свеча касалась запала, и пусть ядро летит.',
    'Поставь пушку вплотную к свече, в точку (242, 396).',
  ],
  de: [
    'Zünde die Kanone',
    'Weit hinten auf dem Boden steht ein Dominostein. Stell die Kanone so, dass die Kerze das Zündloch berührt, und lass die Kugel fliegen.',
    'Stell die Kanone direkt an die Kerze, bei (242, 396).',
  ],
  fr: [
    'Allume le canon',
    'Un domino se dresse loin sur le sol. Place le canon pour que la bougie touche la lumière et laisse partir le boulet.',
    'Pose le canon contre la bougie, en (242, 396).',
  ],
  es: [
    'Enciende el cañón',
    'Una ficha de dominó está lejos en el suelo. Coloca el cañón para que la vela toque el oído y deja volar la bala.',
    'Pon el cañón pegado a la vela, en (242, 396).',
  ],
  zh: [
    '点燃大炮',
    '远处地上立着一块多米诺骨牌。把大炮放在蜡烛旁，让烛火碰到点火孔，炮弹就会飞出去。',
    '把大炮紧贴蜡烛放在 (242, 396)。',
  ],
  ja: [
    '大砲に火をつけよう',
    '床の遠くにドミノが立っている。ろうそくが点火口に触れるように大砲を置いて、砲弾を飛ばそう。',
    'ろうそくにぴったり付けて (242, 396) に大砲を置こう。',
  ],
  ko: [
    '대포에 불을 붙여라',
    '바닥 멀리에 도미노가 서 있습니다. 촛불이 점화구에 닿도록 대포를 놓고 포탄을 날리세요.',
    '대포를 촛불에 바짝 붙여 (242, 396)에 놓으세요.',
  ],
  nb: [
    'Tenn kanonen',
    'En dominobrikke står langt borte på gulvet. Sett kanonen slik at lyset berører tennhullet, og la kula fly.',
    'Sett kanonen helt inntil lyset, på (242, 396).',
  ],
};

/** G02 lesson: a falling ball jerks the rope on the toy gun trigger. */
export const TOY_GUN_LESSON_TEXT: Record<Lang, MissionText> = {
  en: [
    'Jerk the rope',
    'A ball is about to roll off its ramp. Tie it to the toy gun so the fall pulls the trigger.',
    'Run a rope from the toy gun to the ball.',
  ],
  ru: [
    'Дёрни верёвку',
    'Шар вот-вот скатится с горки. Привяжи его к игрушечному пистолету, чтобы падение дёрнуло спуск.',
    'Протяни верёвку от пистолета к шару.',
  ],
  de: [
    'Reiß am Seil',
    'Eine Kugel rollt gleich von ihrer Rampe. Binde sie an die Spielzeugpistole, damit der Fall den Abzug zieht.',
    'Spann ein Seil von der Spielzeugpistole zur Kugel.',
  ],
  fr: [
    'Tire la corde',
    'Une boule va rouler hors de sa rampe. Attache-la au pistolet jouet pour que sa chute tire la détente.',
    'Tends une corde du pistolet jouet à la boule.',
  ],
  es: [
    'Tira de la cuerda',
    'Una bola está a punto de rodar fuera de su rampa. Átala a la pistola de juguete para que la caída tire del gatillo.',
    'Tiende una cuerda de la pistola de juguete a la bola.',
  ],
  zh: [
    '拉一下绳子',
    '一个球马上要从斜坡上滚下去。把它拴在玩具枪上，让它落下时扯动扳机。',
    '从玩具枪拉一根绳子到球上。',
  ],
  ja: [
    'ロープを引こう',
    'ボールが坂から転がり落ちそうだ。おもちゃの銃に結んで、落ちる勢いで引き金を引かせよう。',
    'おもちゃの銃からボールへロープを張ろう。',
  ],
  ko: [
    '밧줄을 당겨라',
    '공이 곧 경사로에서 굴러떨어집니다. 장난감 총에 묶어 떨어지는 힘으로 방아쇠를 당기게 하세요.',
    '장난감 총에서 공까지 밧줄을 이으세요.',
  ],
  nb: [
    'Rykk i tauet',
    'En kule er i ferd med å trille av rampen. Knyt den til lekepistolen så fallet trekker av.',
    'Strekk et tau fra lekepistolen til kula.',
  ],
};
