import type { Lang } from '../langs.ts';
import type { WalledLine } from '../walled/text-types.ts';

export const WALLED3D_TEXT_11: Record<Lang, WalledLine> = {
  en: [
    'Belt behind the wall',
    'A door holds the ball. Drive the generator behind the wall to open it.',
    'A belt joins two axles only when both turn in the same depth plane.',
    'Look from the top. Seat the wheel in the niche behind the wall, then connect it to the generator.',
  ],
  ru: [
    'Ремень за стеной',
    'Дверь держит шар. Раскрутите генератор за стеной, чтобы её открыть.',
    'Ремень соединяет две оси, только если обе вращаются в одной плоскости по глубине.',
    'Посмотрите сверху. Поставьте колесо в нишу за стеной и соедините его с генератором.',
  ],
  de: [
    'Riemen hinter der Wand',
    'Eine Tür hält die Kugel auf. Treibe den Generator hinter der Wand an, um sie zu öffnen.',
    'Ein Riemen verbindet zwei Achsen nur, wenn beide in derselben Tiefenebene drehen.',
    'Schau von oben. Setze das Rad in die Nische hinter der Wand und verbinde es mit dem Generator.',
  ],
  fr: [
    'La courroie derrière le mur',
    'Une porte retient la bille. Entraînez le générateur derrière le mur pour l’ouvrir.',
    'Une courroie ne relie deux axes que s’ils tournent dans le même plan de profondeur.',
    'Regardez d’en haut. Placez la roue dans la niche derrière le mur, puis reliez-la au générateur.',
  ],
  es: [
    'La correa tras el muro',
    'Una puerta retiene la bola. Mueve el generador que está tras el muro para abrirla.',
    'Una correa solo une dos ejes si ambos giran en el mismo plano de profundidad.',
    'Mira desde arriba. Coloca la rueda en el nicho tras el muro y conéctala al generador.',
  ],
  zh: [
    '墙后的皮带',
    '一扇门挡住了球。带动墙后的发电机，把门打开。',
    '只有两根轴在同一深度平面内转动时，皮带才能连接它们。',
    '从上方观察。把轮子放进墙后的壁龛，再把它连接到发电机。',
  ],
  ja: [
    '壁の裏のベルト',
    '扉が玉を止めています。壁の裏の発電機を回して扉を開けましょう。',
    'ベルトは、2つの軸が同じ奥行きの面で回るときだけつなげます。',
    '上から見ます。壁の裏のくぼみに車輪を置き、発電機とつなぎます。',
  ],
  ko: [
    '벽 뒤의 벨트',
    '문이 공을 막고 있습니다. 벽 뒤의 발전기를 돌려 문을 여세요.',
    '벨트는 두 축이 같은 깊이의 평면에서 돌 때만 연결됩니다.',
    '위에서 보세요. 벽 뒤 틈새에 바퀴를 놓고 발전기와 연결하세요.',
  ],
  nb: [
    'Reimen bak veggen',
    'En dør holder kulen igjen. Driv generatoren bak veggen for å åpne den.',
    'En reim kobler to aksler bare når begge går i samme dybdeplan.',
    'Se ovenfra. Sett hjulet i nisjen bak veggen, og koble det til generatoren.',
  ],
};

const at = 'X 380, Y 320, Z -200';
/** The construction hint: the seat of the wheel and its belt. */
export const WALLED3D_NOTE_11: Record<Lang, string> = {
  en: `Set the squirrel runner wheel to ${at} and connect it to the generator.`,
  ru: `Поставьте колесо с белкой в ${at} и соедините его с генератором.`,
  de: `Setze das Eichhörnchen-Laufrad auf ${at} und verbinde es mit dem Generator.`,
  fr: `Placez la roue à écureuil en ${at} et reliez-la au générateur.`,
  es: `Coloca la rueda de ardilla en ${at} y conéctala al generador.`,
  zh: `把松鼠跑轮放在 ${at}，再连接到发电机。`,
  ja: `リスの回し車を ${at} に置き、発電機とつなぎます。`,
  ko: `다람쥐 쳇바퀴를 ${at}에 놓고 발전기와 연결하세요.`,
  nb: `Sett ekornhjulet på ${at}, og koble det til generatoren.`,
};
