import type { Lang } from './langs.ts';
import type { MissionText } from './machine-w04-mission-copy-training.ts';

/** Light gravity: a blower lifts a rubber ball that it can't lift in the usual workshop. */
export const LIGHT_GRAVITY_TEXT: Record<Lang, MissionText> = {
  en: [
    'Light-gravity lift',
    'Gravity here is 0.3 g. Lift the rubber ball into the upper receiver with air alone.',
    'Place the gentle blower under the ball at (480, 392), pointing up.',
  ],
  ru: [
    'Подъём при слабой гравитации',
    'Гравитация здесь 0,3 g. Поднимите резиновый мяч в верхний приёмник одним потоком воздуха.',
    'Поставьте мягкий вентилятор под мяч в точку (480, 392), соплом вверх.',
  ],
  de: [
    'Auftrieb bei schwacher Schwerkraft',
    'Die Schwerkraft beträgt hier 0,3 g. Heben Sie den Gummiball nur mit Luft in den oberen Empfänger.',
    'Setzen Sie das sanfte Gebläse unter den Ball auf (480, 392), nach oben gerichtet.',
  ],
  fr: [
    'Envol en gravité faible',
    'Ici, la gravité vaut 0,3 g. Soulevez la balle en caoutchouc jusqu’au réceptacle du haut avec de l’air seulement.',
    'Placez la soufflerie douce sous la balle en (480, 392), tournée vers le haut.',
  ],
  es: [
    'Elevación con poca gravedad',
    'Aquí la gravedad es de 0,3 g. Sube la pelota de goma al receptor superior solo con aire.',
    'Coloca el soplador suave bajo la pelota en (480, 392), apuntando hacia arriba.',
  ],
  zh: [
    '低重力升空',
    '这里的重力只有 0.3 g。只用气流把橡胶球送进上方的接收器。',
    '把轻柔鼓风机放在球下方 (480, 392)，朝上吹。',
  ],
  ja: [
    '弱い重力で浮かせる',
    'ここの重力は 0.3 g です。空気の流れだけでゴムボールを上の受け口へ運びます。',
    'やさしい送風機をボールの下 (480, 392) に上向きで置きます。',
  ],
  ko: [
    '약한 중력에서 띄우기',
    '이곳의 중력은 0.3 g입니다. 바람만으로 고무공을 위쪽 수신기까지 올리세요.',
    '부드러운 송풍기를 공 아래 (480, 392)에 위쪽을 향하게 놓으세요.',
  ],
  nb: [
    'Løft i svak tyngdekraft',
    'Tyngdekraften her er 0,3 g. Løft gummiballen opp i den øvre mottakeren med bare luft.',
    'Sett den milde vifta under ballen på (480, 392), med munnstykket opp.',
  ],
};

/** Dense air: a balloon lifts a brass ball, twice its usual load. */
export const DENSE_AIR_TEXT: Record<Lang, MissionText> = {
  en: [
    'Dense-air balloon',
    'The air here is twice as dense, so a balloon lifts twice as much. Raise the brass ball into the upper receiver.',
    'Place the balloon at (480, 230), then connect it to the brass ball.',
  ],
  ru: [
    'Шар в плотном воздухе',
    'Воздух здесь вдвое плотнее, и шар поднимает вдвое больше. Поднимите латунный мяч в верхний приёмник.',
    'Поставьте воздушный шар в точку (480, 230) и соедините его с латунным мячом.',
  ],
  de: [
    'Ballon in dichter Luft',
    'Die Luft ist hier doppelt so dicht, ein Ballon hebt also doppelt so viel. Heben Sie die Messingkugel in den oberen Empfänger.',
    'Setzen Sie den Ballon auf (480, 230) und verbinden Sie ihn mit der Messingkugel.',
  ],
  fr: [
    'Ballon en air dense',
    'Ici, l’air est deux fois plus dense : un ballon soulève deux fois plus. Montez la bille en laiton jusqu’au réceptacle du haut.',
    'Placez le ballon en (480, 230), puis reliez-le à la bille en laiton.',
  ],
  es: [
    'Globo en aire denso',
    'Aquí el aire es el doble de denso, así que un globo levanta el doble. Sube la bola de latón al receptor superior.',
    'Coloca el globo en (480, 230) y conéctalo a la bola de latón.',
  ],
  zh: [
    '浓密空气中的气球',
    '这里的空气密度是平时的两倍，气球能提起两倍的重量。把黄铜球送进上方的接收器。',
    '把气球放在 (480, 230)，再把它连到黄铜球上。',
  ],
  ja: [
    '濃い空気の気球',
    'ここの空気は 2 倍の密度なので、気球は 2 倍の重さを持ち上げます。真鍮の球を上の受け口へ運びます。',
    '気球を (480, 230) に置き、真鍮の球につなぎます。',
  ],
  ko: [
    '짙은 공기 속 풍선',
    '이곳의 공기는 두 배로 짙어서 풍선이 두 배를 들어 올립니다. 황동 공을 위쪽 수신기까지 올리세요.',
    '풍선을 (480, 230)에 놓고 황동 공과 연결하세요.',
  ],
  nb: [
    'Ballong i tett luft',
    'Lufta her er dobbelt så tett, så en ballong løfter dobbelt så mye. Løft messingkula opp i den øvre mottakeren.',
    'Sett ballongen på (480, 230), og koble den til messingkula.',
  ],
};
