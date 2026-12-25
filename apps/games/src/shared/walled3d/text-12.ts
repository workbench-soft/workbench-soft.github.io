import type { Lang } from '../langs.ts';
import type { WalledLine } from '../walled/text-types.ts';

export const WALLED3D_TEXT_12: Record<Lang, WalledLine> = {
  en: [
    'Through the brick',
    'A brick wall stands between the ball and the hole. Open a gap in it.',
    'A blast knocks out only the bricks next to it. Nitro goes off when it lands hard.',
    'Look from the top. Hang the nitro just before the wall, in line with the ball, and let it drop.',
  ],
  ru: [
    'Сквозь кирпич',
    'Между шаром и лункой стоит кирпичная стена. Пробейте в ней проём.',
    'Взрыв выбивает только ближние кирпичи. Нитро взрывается от сильного удара при падении.',
    'Посмотрите сверху. Подвесьте нитро прямо перед стеной, на одной линии с шаром, и дайте ему упасть.',
  ],
  de: [
    'Durch den Backstein',
    'Eine Backsteinmauer steht zwischen der Kugel und dem Loch. Schlage eine Lücke hinein.',
    'Eine Explosion bricht nur die nächsten Steine heraus. Nitro explodiert, wenn es hart aufschlägt.',
    'Schau von oben. Hänge das Nitro knapp vor die Mauer, auf die Linie der Kugel, und lass es fallen.',
  ],
  fr: [
    'À travers la brique',
    'Un mur de briques sépare la bille du trou. Ouvrez-y une brèche.',
    'Une explosion ne fait sauter que les briques voisines. La nitro explose quand elle tombe durement.',
    'Regardez d’en haut. Suspendez la nitro juste devant le mur, dans l’axe de la bille, et laissez-la tomber.',
  ],
  es: [
    'A través del ladrillo',
    'Un muro de ladrillo separa la bola del hoyo. Abre un hueco en él.',
    'Una explosión solo arranca los ladrillos cercanos. La nitro explota cuando cae con fuerza.',
    'Mira desde arriba. Cuelga la nitro justo antes del muro, en línea con la bola, y déjala caer.',
  ],
  zh: [
    '穿过砖墙',
    '球和球洞之间有一堵砖墙。在墙上炸开一个缺口。',
    '爆炸只会炸掉旁边的砖块。硝化瓶重重落地时会爆炸。',
    '从上方观察。把硝化瓶悬在墙的正前方，与球对齐，然后让它落下。',
  ],
  ja: [
    'レンガの向こうへ',
    '玉と穴の間にレンガの壁があります。壁に穴を開けましょう。',
    '爆発で壊れるのは近くのレンガだけです。ニトロは強く落ちると爆発します。',
    '上から見ます。ニトロを壁のすぐ手前、玉と同じ線の上に置いて、落とします。',
  ],
  ko: [
    '벽돌을 뚫고',
    '공과 구멍 사이에 벽돌 벽이 있습니다. 벽에 틈을 내세요.',
    '폭발은 가까운 벽돌만 부숩니다. 니트로는 세게 떨어지면 폭발합니다.',
    '위에서 보세요. 니트로를 벽 바로 앞, 공과 같은 줄에 띄워 놓고 떨어뜨리세요.',
  ],
  nb: [
    'Gjennom mursteinen',
    'En mursteinsvegg står mellom kulen og hullet. Lag en åpning i den.',
    'En eksplosjon slår bare ut mursteinene i nærheten. Nitro eksploderer når den lander hardt.',
    'Se ovenfra. Heng nitroen rett foran veggen, på linje med kulen, og la den falle.',
  ],
};

const at = 'X 490, Y 300, Z -130';
/** The construction hint: where the nitro hangs. */
export const WALLED3D_NOTE_12: Record<Lang, string> = {
  en: `Set the nitro to ${at}.`,
  ru: `Поставьте нитро в ${at}.`,
  de: `Setze das Nitro auf ${at}.`,
  fr: `Placez la nitro en ${at}.`,
  es: `Coloca la nitro en ${at}.`,
  zh: `把硝化瓶放在 ${at}。`,
  ja: `ニトロを ${at} に置きます。`,
  ko: `니트로를 ${at}에 놓으세요.`,
  nb: `Sett nitroen på ${at}.`,
};
