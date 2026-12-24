import type { Lang } from '../langs.ts';
import type { WalledLine } from '../walled/text-types.ts';

export const WALLED3D_TEXT_10: Record<Lang, WalledLine> = {
  en: [
    'Over and under',
    'Each ball starts on the wrong side. Draw two chutes that cross and take each ball to its own cup.',
    'Chutes that meet at one height block each other. One has to pass over the other.',
    'Start the lower chute further down, so a ball fits under the upper one where they cross.',
  ],
  ru: [
    'Один над другим',
    'Каждый шар стоит не с той стороны. Проведите два жёлоба крест-накрест, чтобы каждый шар попал в свою лунку.',
    'Жёлоба на одной высоте мешают друг другу. Один должен пройти над другим.',
    'Начните нижний жёлоб пониже, чтобы на перекрёстке шар прошёл под верхним.',
  ],
  de: [
    'Drüber und drunter',
    'Jede Kugel startet auf der falschen Seite. Zeichne zwei Rinnen, die sich kreuzen und jede Kugel in ihr Loch bringen.',
    'Rinnen auf gleicher Höhe blockieren sich. Eine muss über die andere führen.',
    'Beginne die untere Rinne tiefer, damit an der Kreuzung eine Kugel unter die obere passt.',
  ],
  fr: [
    'Dessus, dessous',
    'Chaque bille part du mauvais côté. Tracez deux goulottes qui se croisent et mènent chaque bille à son trou.',
    'Deux goulottes à la même hauteur se bloquent. L’une doit passer au-dessus de l’autre.',
    'Commencez la goulotte du bas plus bas, pour qu’une bille passe sous l’autre au croisement.',
  ],
  es: [
    'Por encima y por debajo',
    'Cada bola empieza en el lado equivocado. Traza dos canales que se crucen y lleven cada bola a su hoyo.',
    'Dos canales a la misma altura se bloquean. Uno debe pasar por encima del otro.',
    'Empieza el canal inferior más abajo, para que una bola quepa bajo el superior en el cruce.',
  ],
  zh: [
    '一上一下',
    '两个球都在错误的一侧。画两条交叉的滑槽，把每个球送进自己的球洞。',
    '高度相同的滑槽会互相挡住。其中一条必须从另一条上方经过。',
    '把下面的滑槽起点放低一些，让球在交叉处能从上面的滑槽下通过。',
  ],
  ja: [
    '上と下で交差',
    'どちらの玉も反対側から始まります。交差する2本のシュートを描き、それぞれのホールへ運びましょう。',
    '同じ高さのシュートは互いをふさぎます。片方をもう片方の上に通します。',
    '下のシュートを低めに始めると、交差点で玉が上のシュートの下を通れます。',
  ],
  ko: [
    '위로 아래로',
    '두 공이 모두 반대쪽에서 출발합니다. 엇갈리는 활송로 두 개를 그려 각 공을 제 홀로 보내세요.',
    '높이가 같은 활송로는 서로를 막습니다. 하나가 다른 하나 위로 지나가야 합니다.',
    '아래 활송로를 더 낮게 시작하면 교차점에서 공이 위 활송로 밑을 지날 수 있습니다.',
  ],
  nb: [
    'Over og under',
    'Hver kule starter på feil side. Tegn to renner som krysser hverandre og fører hver kule til sitt hull.',
    'Renner i samme høyde sperrer for hverandre. Den ene må gå over den andre.',
    'Start den nederste rennen lavere, så en kule får plass under den øverste i krysset.',
  ],
};

const one = 'X 160, Y 170, Z -220 → X 590, Y 450, Z 120';
const two = 'X 160, Y 260, Z 220 → X 590, Y 570, Z -120';
/** The construction hint: the points of both reference chutes. */
export const WALLED3D_NOTE_10: Record<Lang, string> = {
  en: `Draw one chute through ${one} and one through ${two}.`,
  ru: `Проведите один жёлоб через ${one}, второй через ${two}.`,
  de: `Zeichne eine Rinne durch ${one} und eine durch ${two}.`,
  fr: `Tracez une goulotte par ${one} et une par ${two}.`,
  es: `Traza un canal por ${one} y otro por ${two}.`,
  zh: `画一条滑槽经过 ${one}，另一条经过 ${two}。`,
  ja: `${one} を通るシュートと、${two} を通るシュートを描きます。`,
  ko: `${one}를 지나는 활송로와 ${two}를 지나는 활송로를 그리세요.`,
  nb: `Tegn én renne gjennom ${one} og én gjennom ${two}.`,
};
