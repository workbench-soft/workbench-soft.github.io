import type { Lang } from '../langs.ts';
import type { WalledLine } from '../walled/text-types.ts';

export const WALLED3D_TEXT_09: Record<Lang, WalledLine> = {
  en: [
    'Behind the block',
    'A stone block hides the cup behind a corner. Draw one chute that takes the ball around it.',
    'A chute keeps the ball between its rims, so the track itself can turn into the depth.',
    'Lead the chute right past the block, then away from you under the arch, always downhill.',
  ],
  ru: [
    'За каменным блоком',
    'Каменный блок закрывает лунку за углом. Проведите один жёлоб, который отвезёт шар вокруг него.',
    'Бортики держат шар в жёлобе, поэтому дорожка сама может уйти в глубину.',
    'Ведите жёлоб вправо мимо блока, потом от себя под аркой, всё время вниз.',
  ],
  de: [
    'Hinter dem Block',
    'Ein Steinblock verdeckt das Loch hinter einer Ecke. Zeichne eine Rinne, die die Kugel darum herumführt.',
    'Die Ränder halten die Kugel in der Rinne, also kann die Bahn selbst in die Tiefe abbiegen.',
    'Führe die Rinne rechts am Block vorbei, dann von dir weg unter dem Bogen durch, immer bergab.',
  ],
  fr: [
    'Derrière le bloc',
    'Un bloc de pierre cache le trou derrière un angle. Tracez une goulotte qui en fait le tour avec la bille.',
    'Les rebords gardent la bille dans la goulotte : la piste peut donc tourner vers le fond.',
    'Menez la goulotte à droite du bloc, puis loin de vous sous l’arche, toujours en descente.',
  ],
  es: [
    'Detrás del bloque',
    'Un bloque de piedra oculta el hoyo tras una esquina. Traza un canal que lleve la bola alrededor.',
    'Los bordes mantienen la bola en el canal, así que la pista puede girar hacia el fondo.',
    'Lleva el canal a la derecha del bloque y luego lejos de ti bajo el arco, siempre cuesta abajo.',
  ],
  zh: [
    '石块背后',
    '石块把球洞挡在拐角后面。画一条滑槽，让球绕过石块。',
    '滑槽的挡边会把球留在里面，所以轨道本身就能转向纵深。',
    '让滑槽从石块右侧经过，再从拱门下向远处延伸，一路向下。',
  ],
  ja: [
    'ブロックの裏側',
    '石のブロックが角の向こうのホールを隠しています。玉を回り込ませるシュートを1本描きましょう。',
    '縁が玉をシュートの中に保つので、コースそのものを奥へ曲げられます。',
    'ブロックの右を通し、アーチの下を奥へ、ずっと下り坂で進めます。',
  ],
  ko: [
    '돌덩이 뒤편',
    '돌덩이가 모퉁이 뒤의 홀을 가립니다. 공을 돌려보낼 활송로를 하나 그리세요.',
    '턱이 공을 활송로 안에 붙잡아 두므로 트랙이 안쪽 깊이로 꺾일 수 있습니다.',
    '활송로를 돌덩이 오른쪽으로 지나게 한 뒤 아치 아래 먼 쪽으로, 계속 내리막으로 이으세요.',
  ],
  nb: [
    'Bak blokken',
    'En steinblokk skjuler hullet bak et hjørne. Tegn én renne som fører kulen rundt den.',
    'Kantene holder kulen i rennen, så selve banen kan svinge innover i dybden.',
    'Før rennen til høyre for blokken, så bort fra deg under buen, hele tiden nedover.',
  ],
};

const points = 'X 85, Y 210, Z 0 → X 490, Y 285, Z -10 → X 485, Y 380, Z -250';
/** The construction hint: the points of the reference chute. */
export const WALLED3D_NOTE_09: Record<Lang, string> = {
  en: `Draw a chute through ${points}.`,
  ru: `Проведите жёлоб через ${points}.`,
  de: `Zeichne eine Rinne durch ${points}.`,
  fr: `Tracez une goulotte par ${points}.`,
  es: `Traza un canal por ${points}.`,
  zh: `画一条滑槽，经过 ${points}。`,
  ja: `${points} を通るシュートを描きます。`,
  ko: `${points}를 지나는 활송로를 그리세요.`,
  nb: `Tegn en renne gjennom ${points}.`,
};
