import type { Lang } from './langs.ts';
import type { MissionText } from './machine-w04-mission-copy-training.ts';

export const STRONG_SUPPLY_TEXT: Record<Lang, MissionText> = {
  en: [
    'High-pressure supply',
    'Supply the locked piston from a 240 kPa compressor and push the ball along the track.',
    'Place the high-pressure compressor at (160, 170) and connect its hose to the piston.',
  ],
  ru: [
    'Подача высокого давления',
    'Подайте воздух на закреплённый поршень от компрессора 240 кПа и толкните шар по дорожке.',
    'Поставьте компрессор высокого давления в точку (160, 170) и подключите его шланг к поршню.',
  ],
  de: [
    'Hochdruckversorgung',
    'Versorgen Sie den fixierten Kolben aus einem 240-kPa-Kompressor und schieben Sie die Kugel die Bahn entlang.',
    'Setzen Sie den Hochdruckkompressor auf (160, 170) und schließen Sie seinen Schlauch an den Kolben an.',
  ],
  fr: [
    'Alimentation haute pression',
    'Alimentez le piston fixé avec un compresseur de 240 kPa et poussez la balle le long de la piste.',
    'Placez le compresseur haute pression en (160, 170) et raccordez son tuyau au piston.',
  ],
  es: [
    'Suministro de alta presión',
    'Alimenta el pistón fijo con un compresor de 240 kPa y empuja la bola por la pista.',
    'Coloca el compresor de alta presión en (160, 170) y conecta su manguera al pistón.',
  ],
  zh: [
    '高压供气',
    '用 240 kPa 压缩机给固定的活塞供气，把球沿轨道推出去。',
    '把高压压缩机放在 (160, 170)，并把它的气管连到活塞。',
  ],
  ja: [
    '高圧エア供給',
    '240 kPa のコンプレッサーから固定ピストンに給気し、ボールをレールに沿って押し出します。',
    '高圧コンプレッサーを (160, 170) に置き、ホースをピストンにつなぎます。',
  ],
  ko: [
    '고압 공기 공급',
    '240 kPa 압축기로 고정된 피스톤에 공기를 공급해 공을 트랙을 따라 밀어내세요.',
    '고압 압축기를 (160, 170)에 놓고 호스를 피스톤에 연결하세요.',
  ],
  nb: [
    'Høytrykkstilførsel',
    'Forsyn det låste stempelet fra en 240 kPa-kompressor og skyv ballen langs banen.',
    'Plasser høytrykkskompressoren på (160, 170) og koble slangen til stempelet.',
  ],
};

export const MAGNETIC_TRIP_TEXT: Record<Lang, MissionText> = {
  en: [
    'Magnetic trip switch',
    'Pull the steel bearing sideways into a limit switch. The switch must start the motor wheel.',
    'Place the steel magnet at (510, 170) and the limit switch at (475, 205). Wire the switch to the wheel.',
  ],
  ru: [
    'Магнитный концевой выключатель',
    'Притяните стальной шарик вбок к концевому выключателю. Выключатель должен запустить колесо мотора.',
    'Поставьте стальной магнит в (510, 170), концевой выключатель в (475, 205) и соедините выключатель с колесом.',
  ],
  de: [
    'Magnetischer Endschalter',
    'Ziehen Sie die Stahlkugel seitlich gegen einen Endschalter. Der Schalter muss das Antriebsrad starten.',
    'Setzen Sie den Stahlmagneten auf (510, 170) und den Endschalter auf (475, 205). Verbinden Sie den Schalter mit dem Rad.',
  ],
  fr: [
    'Fin de course magnétique',
    'Attirez la bille d’acier sur le côté contre un interrupteur de fin de course. L’interrupteur doit démarrer la roue motrice.',
    'Placez l’aimant à acier en (510, 170) et l’interrupteur de fin de course en (475, 205). Reliez l’interrupteur à la roue.',
  ],
  es: [
    'Final de carrera magnético',
    'Atrae la bola de acero de lado contra un final de carrera. El interruptor debe arrancar la rueda motriz.',
    'Coloca el imán para acero en (510, 170) y el final de carrera en (475, 205). Conecta el interruptor a la rueda.',
  ],
  zh: [
    '磁力限位开关',
    '把钢珠从侧面吸到限位开关上。开关必须启动电机轮。',
    '把钢磁铁放在 (510, 170)，限位开关放在 (475, 205)，再把开关连到轮子。',
  ],
  ja: [
    '磁石でリミットスイッチ',
    '鋼球を横に引き寄せてリミットスイッチに当てます。スイッチでモーター車輪を始動させてください。',
    '鋼用磁石を (510, 170)、リミットスイッチを (475, 205) に置き、スイッチを車輪に配線します。',
  ],
  ko: [
    '자석 리밋 스위치',
    '강철 구슬을 옆으로 끌어당겨 리밋 스위치에 닿게 하세요. 스위치가 모터 바퀴를 돌려야 합니다.',
    '강철 자석을 (510, 170)에, 리밋 스위치를 (475, 205)에 놓고 스위치를 바퀴에 연결하세요.',
  ],
  nb: [
    'Magnetisk endebryter',
    'Trekk stålkulen sidelengs inn i en endebryter. Bryteren skal starte motorhjulet.',
    'Plasser stålmagneten på (510, 170) og endebryteren på (475, 205). Koble bryteren til hjulet.',
  ],
};
