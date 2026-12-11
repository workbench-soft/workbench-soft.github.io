import type { Lang } from './langs.ts';
import type { MissionText } from './machine-w04-mission-copy-training.ts';

/** G01 lesson: a candle lights a fuse, the fuse fires dynamite, the blast splinters a plank wall. */
export const FUSE_LESSON_TEXT: Record<Lang, MissionText> = {
  en: [
    'Fuse to the plank wall',
    'A plank wall keeps the ball from the receiver. Carry the candle flame to dynamite and let the blast do the rest.',
    'Lay the fuse from the candle at (275, 408), then set the dynamite at its end at (378, 402).',
  ],
  ru: [
    'Фитиль к дощатой стенке',
    'Дощатая стенка не пускает мяч к приёмнику. Доведите пламя свечи до динамита, остальное сделает взрыв.',
    'Положите фитиль от свечи в точку (275, 408), а динамит поставьте у его конца в точку (378, 402).',
  ],
  de: [
    'Zündschnur zur Bretterwand',
    'Eine Bretterwand hält den Ball vom Empfänger fern. Führe die Kerzenflamme zum Dynamit, die Explosion erledigt den Rest.',
    'Lege die Zündschnur von der Kerze auf (275, 408) und das Dynamit an ihr Ende auf (378, 402).',
  ],
  fr: [
    'Mèche vers le mur de planches',
    'Un mur de planches sépare la balle du réceptacle. Mène la flamme de la bougie jusqu’à la dynamite, l’explosion fera le reste.',
    'Pose la mèche depuis la bougie en (275, 408), puis la dynamite au bout en (378, 402).',
  ],
  es: [
    'Mecha hasta la pared de tablones',
    'Una pared de tablones aparta la pelota del receptor. Lleva la llama de la vela hasta la dinamita y la explosión hará el resto.',
    'Coloca la mecha desde la vela en (275, 408) y la dinamita en su extremo en (378, 402).',
  ],
  zh: [
    '导火索通向木板墙',
    '木板墙挡住了球，进不了接收器。把蜡烛的火引到炸药上，剩下的交给爆炸。',
    '把导火索从蜡烛铺到 (275, 408)，再把炸药放在它的末端 (378, 402)。',
  ],
  ja: [
    '板の壁へ導火線',
    '板の壁がボールを受け口から遠ざけています。ろうそくの火をダイナマイトまで運べば、あとは爆発の出番です。',
    'ろうそくから導火線を (275, 408) に敷き、その端の (378, 402) にダイナマイトを置こう。',
  ],
  ko: [
    '판자 벽까지 도화선',
    '판자 벽이 공을 받침대에서 막고 있습니다. 양초 불꽃을 다이너마이트까지 옮기면 나머지는 폭발이 합니다.',
    '양초에서 도화선을 (275, 408)에 놓고, 그 끝 (378, 402)에 다이너마이트를 두세요.',
  ],
  nb: [
    'Lunte til planveggen',
    'En plankevegg holder ballen unna mottakeren. Før stearinlysflammen til dynamitten, så gjør smellet resten.',
    'Legg lunten fra lyset på (275, 408), og sett dynamitten ved enden på (378, 402).',
  ],
};

/** G01 lesson: a falling weight presses a plunger detonator wired to dynamite at a brick panel. */
export const DETONATOR_LESSON_TEXT: Record<Lang, MissionText> = {
  en: [
    'Plunger detonator',
    'A brick panel holds the steel ball on the slope. Let the falling weight press a detonator wired to dynamite.',
    'Put the detonator under the weight at (150, 400), the dynamite beside the panel at (491, 402), and wire them.',
  ],
  ru: [
    'Подрывная машинка',
    'Кирпичная панель держит стальной шар на склоне. Пусть падающий груз нажмёт машинку, подключённую к динамиту.',
    'Поставьте машинку под груз в точку (150, 400), динамит у панели в точку (491, 402) и соедините их проводом.',
  ],
  de: [
    'Zündmaschine',
    'Eine Ziegelwand hält die Stahlkugel am Hang. Lass das fallende Gewicht eine mit Dynamit verbundene Zündmaschine drücken.',
    'Stelle die Zündmaschine unter das Gewicht auf (150, 400), das Dynamit neben die Wand auf (491, 402) und verbinde sie.',
  ],
  fr: [
    'Détonateur à poignée',
    'Un panneau de briques retient la bille d’acier sur la pente. Laisse le poids qui tombe enfoncer un détonateur relié à la dynamite.',
    'Pose le détonateur sous le poids en (150, 400), la dynamite près du panneau en (491, 402), puis relie-les.',
  ],
  es: [
    'Detonador de émbolo',
    'Un panel de ladrillo sujeta la bola de acero en la pendiente. Deja que el peso que cae pulse un detonador unido a la dinamita.',
    'Pon el detonador bajo el peso en (150, 400), la dinamita junto al panel en (491, 402) y únelos con un cable.',
  ],
  zh: [
    '按压起爆器',
    '砖墙板把钢球挡在斜坡上。让落下的重物压下连着炸药的起爆器。',
    '把起爆器放在重物下方 (150, 400)，把炸药放在墙板旁 (491, 402)，再用导线连起来。',
  ],
  ja: [
    '押し込み式起爆装置',
    'れんがの壁が鋼の玉を坂に止めています。落ちるおもりに、ダイナマイトへつないだ起爆装置を押させよう。',
    'おもりの下 (150, 400) に起爆装置、壁の横 (491, 402) にダイナマイトを置き、配線でつなごう。',
  ],
  ko: [
    '누름식 기폭기',
    '벽돌 벽이 강철 공을 비탈에 붙잡고 있습니다. 떨어지는 추가 다이너마이트에 연결한 기폭기를 누르게 하세요.',
    '추 아래 (150, 400)에 기폭기를, 벽 옆 (491, 402)에 다이너마이트를 두고 전선으로 연결하세요.',
  ],
  nb: [
    'Tennmaskin',
    'En murvegg holder stålkula i bakken. La loddet som faller trykke ned en tennmaskin koblet til dynamitt.',
    'Sett tennmaskinen under loddet på (150, 400), dynamitten ved veggen på (491, 402), og koble dem sammen.',
  ],
};
