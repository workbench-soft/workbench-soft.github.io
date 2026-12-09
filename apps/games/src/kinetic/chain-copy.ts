import { defineCopy } from './i18n/define.ts';

// Names, inspector text and lesson text for the W03 articulated chain beads.
export const chainCopy = defineCopy(
  'chain',
  {
    chainBead: 'Steel chain bead',
    heavyChainLink: 'Iron chain bead',
    detail:
      'Link it to an anchor or another bead up to {pitch} px away. Each link is a real colliding bead, so the chain swings, drapes and strikes.',
    title: '{name} workshop',
    description: 'Hang a chain of beads from the anchor so its swinging end knocks over the domino.',
    hint: 'Line up the beads to the right of the anchor, then link the anchor to the first bead and each bead to the next.',
  },
  {
    ru: {
      chainBead: 'Стальное звено-бусина',
      heavyChainLink: 'Железное звено-бусина',
      detail:
        'Соедините с опорой или другой бусиной на расстоянии до {pitch} px. Каждое звено сталкивается с предметами, поэтому цепь раскачивается, провисает и бьёт.',
      title: 'Мастерская: {name}',
      description: 'Подвесьте цепочку бусин к опоре, чтобы её качающийся конец опрокинул домино.',
      hint: 'Выложите бусины справа от опоры, затем соедините опору с первой бусиной и каждую бусину со следующей.',
    },
    de: {
      chainBead: 'Stahl-Kettenperle',
      heavyChainLink: 'Eisen-Kettenperle',
      detail:
        'Verbinde sie mit einem Anker oder einer Perle bis {pitch} px entfernt. Jedes Glied ist eine echte, kollidierende Perle, darum schwingt, hängt und schlägt die Kette.',
      title: 'Werkstatt: {name}',
      description: 'Häng eine Perlenkette an den Anker, damit ihr schwingendes Ende den Dominostein umwirft.',
      hint: 'Reih die Perlen rechts vom Anker auf und verbinde den Anker mit der ersten Perle und jede Perle mit der nächsten.',
    },
    fr: {
      chainBead: 'Perle de chaîne en acier',
      heavyChainLink: 'Perle de chaîne en fer',
      detail:
        'Relie-la à un ancrage ou à une perle jusqu’à {pitch} px. Chaque maillon est une vraie perle qui entre en collision : la chaîne se balance, pend et frappe.',
      title: 'Atelier : {name}',
      description: 'Suspends une chaîne de perles à l’ancrage pour que son extrémité en balancier renverse le domino.',
      hint: 'Aligne les perles à droite de l’ancrage, puis relie l’ancrage à la première perle et chaque perle à la suivante.',
    },
    es: {
      chainBead: 'Cuenta de cadena de acero',
      heavyChainLink: 'Cuenta de cadena de hierro',
      detail:
        'Únela a un anclaje o a otra cuenta a hasta {pitch} px. Cada eslabón es una cuenta real que choca, así que la cadena oscila, cuelga y golpea.',
      title: 'Taller: {name}',
      description: 'Cuelga una cadena de cuentas del anclaje para que su extremo oscilante derribe el dominó.',
      hint: 'Alinea las cuentas a la derecha del anclaje y une el anclaje a la primera cuenta y cada cuenta a la siguiente.',
    },
    zh: {
      chainBead: '钢制链珠',
      heavyChainLink: '铁制链珠',
      detail: '连接到 {pitch} px 以内的锚点或另一颗链珠。每一节都是会碰撞的真实链珠，所以链条能摆动、垂落和撞击。',
      title: '{name}工坊',
      description: '把一串链珠挂在锚点上，让摆动的末端撞倒多米诺骨牌。',
      hint: '把链珠排在锚点右侧，再把锚点连到第一颗链珠，并把每颗链珠连到下一颗。',
    },
    ja: {
      chainBead: '鋼のチェーン玉',
      heavyChainLink: '鉄のチェーン玉',
      detail:
        '{pitch} px 以内のアンカーか別の玉につなげます。どの節も実際にぶつかる玉なので、チェーンは揺れ、垂れ下がり、当たります。',
      title: '{name}工房',
      description: 'アンカーに玉のチェーンを吊るし、揺れる先端でドミノを倒そう。',
      hint: 'アンカーの右に玉を並べ、アンカーを最初の玉に、各玉を次の玉につなごう。',
    },
    ko: {
      chainBead: '강철 체인 구슬',
      heavyChainLink: '쇠 체인 구슬',
      detail:
        '{pitch} px 이내의 고정점이나 다른 구슬에 연결하세요. 마디마다 실제로 부딪히는 구슬이라 체인이 흔들리고 늘어지고 부딪힙니다.',
      title: '{name} 작업장',
      description: '고정점에 구슬 체인을 매달아 흔들리는 끝으로 도미노를 쓰러뜨리세요.',
      hint: '구슬을 고정점 오른쪽에 늘어놓고, 고정점을 첫 구슬에, 각 구슬을 다음 구슬에 연결하세요.',
    },
    nb: {
      chainBead: 'Kjedeperle av stål',
      heavyChainLink: 'Kjedeperle av jern',
      detail:
        'Koble den til et feste eller en annen perle opptil {pitch} px unna. Hvert ledd er en ekte perle som kolliderer, så kjedet svinger, henger og slår.',
      title: 'Verksted: {name}',
      description: 'Heng et perlekjede fra festet så den svingende enden velter dominobrikken.',
      hint: 'Legg perlene til høyre for festet, koble festet til den første perlen og hver perle til den neste.',
    },
  },
);
