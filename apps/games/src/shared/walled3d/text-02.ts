import type { Lang } from '../langs.ts';
import type { WalledLine } from '../walled/text-types.ts';

export const WALLED3D_TEXT_02: Record<Lang, WalledLine> = {
  en: [
    'Ceiling fan niche',
    'The ball drops into a tunnel and gets stuck in a dip before a hill. Two niches in the ceiling take a fan.',
    'A fan pushes only what is in front of it, so it must sit before the ball.',
    'Put the fan in the niche before the dip, not the one past the hill.',
  ],
  ru: [
    'Вентилятор в потолке',
    'Шар падает в тоннель и застревает в ложбине перед горкой. В потолке две ниши для вентилятора.',
    'Вентилятор толкает только то, что перед ним, поэтому он должен стоять до шара.',
    'Поставьте вентилятор в нишу перед ложбиной, а не в ту, что за горкой.',
  ],
  de: [
    'Lüfter in der Decke',
    'Die Kugel fällt in einen Tunnel und bleibt in einer Mulde vor einem Hügel liegen. Zwei Nischen in der Decke nehmen einen Lüfter auf.',
    'Ein Lüfter schiebt nur, was vor ihm liegt, also muss er vor der Kugel sitzen.',
    'Setz den Lüfter in die Nische vor der Mulde, nicht in die hinter dem Hügel.',
  ],
  fr: [
    'Ventilateur au plafond',
    'La bille tombe dans un tunnel et reste coincée dans un creux avant une bosse. Deux niches du plafond accueillent un ventilateur.',
    'Un ventilateur ne pousse que ce qui est devant lui : il doit être avant la bille.',
    'Mettez le ventilateur dans la niche avant le creux, pas dans celle après la bosse.',
  ],
  es: [
    'Ventilador en el techo',
    'La bola cae en un túnel y se queda atascada en un hueco antes de una colina. Dos nichos del techo admiten un ventilador.',
    'Un ventilador solo empuja lo que tiene delante, así que debe estar antes de la bola.',
    'Pon el ventilador en el nicho antes del hueco, no en el que está pasada la colina.',
  ],
  zh: [
    '顶部风扇龛',
    '球落进隧道，卡在小丘前的低洼处。隧道顶部有两个可放风扇的龛位。',
    '风扇只推动它前方的东西，所以它必须装在球的前面。',
    '把风扇放进低洼之前的龛位，而不是小丘之后的那个。',
  ],
  ja: [
    '天井のファン',
    'ボールはトンネルに落ち、丘の手前のくぼみで止まります。天井の2つのくぼみにファンを置けます。',
    'ファンは前にあるものだけを押すので、ボールより手前に置く必要があります。',
    'くぼみの手前のニッチにファンを置きます。丘の先のニッチではありません。',
  ],
  ko: [
    '천장 선풍기 홈',
    '공이 터널로 떨어져 언덕 앞의 움푹한 곳에 멈춥니다. 천장의 홈 두 곳에 선풍기를 넣을 수 있습니다.',
    '선풍기는 앞에 있는 것만 밀어내므로 공보다 앞쪽에 있어야 합니다.',
    '움푹한 곳 앞의 홈에 선풍기를 넣으세요. 언덕 너머의 홈이 아닙니다.',
  ],
  nb: [
    'Vifte i taket',
    'Kula faller ned i en tunnel og blir liggende i en dump foran en bakke. To nisjer i taket tar en vifte.',
    'En vifte skyver bare det som ligger foran den, så den må sitte før kula.',
    'Sett vifta i nisjen før dumpen, ikke i den etter bakken.',
  ],
};

/** The fan step of the construction hint. */
export const WALLED3D_FAN_NOTE: Record<Lang, string> = {
  en: 'Put a fan in the ceiling niche nearest the shaft.',
  ru: 'Поставьте вентилятор в нишу потолка, ближнюю к шахте.',
  de: 'Setz einen Lüfter in die Deckennische nahe dem Schacht.',
  fr: 'Placez un ventilateur dans la niche du plafond la plus proche du puits.',
  es: 'Pon un ventilador en el nicho del techo más cercano al pozo.',
  zh: '把风扇放进离竖井最近的顶部龛位。',
  ja: '縦穴に一番近い天井のニッチにファンを置きます。',
  ko: '수직 통로에 가장 가까운 천장 홈에 선풍기를 넣으세요.',
  nb: 'Sett en vifte i takisjen nærmest sjakta.',
};
