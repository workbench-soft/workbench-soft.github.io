import type { Lang } from './langs.ts';

/** Title, description and hint of an authored mission, in every shipped language. */
export type MissionText = readonly [title: string, description: string, hint: string];

export const CLOCK_WHEEL_TEXT: Record<Lang, MissionText> = {
  en: [
    'Clock-driven wheel',
    'Drive the motor wheel with repeating pulses. The clock is high for half of every second.',
    'Place the clock at (300, 100) and wire it to the wheel.',
  ],
  ru: [
    'Колесо от тактового генератора',
    'Запустите колесо мотора повторяющимися импульсами. Генератор выдаёт HIGH половину каждой секунды.',
    'Поставьте генератор в точку (300, 100) и соедините его проводом с колесом.',
  ],
  de: [
    'Taktgesteuertes Rad',
    'Treiben Sie das Antriebsrad mit wiederholten Impulsen an. Der Taktgeber ist jede Sekunde zur Hälfte HIGH.',
    'Setzen Sie den Taktgeber auf (300, 100) und verbinden Sie ihn mit dem Rad.',
  ],
  fr: [
    'Roue cadencée',
    'Entraînez la roue motrice par des impulsions répétées. L’horloge est à HIGH la moitié de chaque seconde.',
    'Placez l’horloge en (300, 100) et reliez-la à la roue.',
  ],
  es: [
    'Rueda al ritmo del reloj',
    'Mueve la rueda motriz con pulsos repetidos. El reloj está en HIGH la mitad de cada segundo.',
    'Coloca el reloj en (300, 100) y conéctalo a la rueda.',
  ],
  zh: [
    '时钟驱动的轮子',
    '用重复脉冲驱动电机轮。时钟每秒有一半时间为 HIGH。',
    '把时钟放在 (300, 100)，并用导线连到轮子。',
  ],
  ja: [
    'クロック駆動の車輪',
    '繰り返しのパルスでモーター車輪を回します。クロックは毎秒の半分だけ HIGH になります。',
    'クロックを (300, 100) に置き、車輪に配線します。',
  ],
  ko: [
    '클록으로 도는 바퀴',
    '반복 펄스로 모터 바퀴를 돌리세요. 클록은 매초 절반 동안 HIGH입니다.',
    '클록을 (300, 100)에 놓고 바퀴에 연결하세요.',
  ],
  nb: [
    'Klokkestyrt hjul',
    'Drive motorhjulet med gjentatte pulser. Klokken er HIGH halvparten av hvert sekund.',
    'Plasser klokken på (300, 100) og koble den til hjulet.',
  ],
};

export const SWITCHED_LAUNCH_TEXT: Record<Lang, MissionText> = {
  en: [
    'Switched wheel launch',
    'Turn on a motor wheel with the manual switch and launch the falling ball to the right.',
    'Place the switched motor wheel at (480, 300) under the ball and wire the switch to it.',
  ],
  ru: [
    'Запуск колесом с выключателем',
    'Включите колесо мотора ручным выключателем и отбросьте падающий шар вправо.',
    'Поставьте управляемое колесо мотора в точку (480, 300) под шаром и соедините с ним выключатель.',
  ],
  de: [
    'Start mit geschaltetem Rad',
    'Schalten Sie ein Antriebsrad mit dem Handschalter ein und schleudern Sie die fallende Kugel nach rechts.',
    'Setzen Sie das geschaltete Antriebsrad unter der Kugel auf (480, 300) und verbinden Sie den Schalter damit.',
  ],
  fr: [
    'Lancement par roue commandée',
    'Allumez une roue motrice avec l’interrupteur manuel et lancez la balle qui tombe vers la droite.',
    'Placez la roue motrice commandée en (480, 300) sous la balle et reliez-y l’interrupteur.',
  ],
  es: [
    'Lanzamiento con rueda conmutada',
    'Enciende una rueda motriz con el interruptor manual y lanza la bola que cae hacia la derecha.',
    'Coloca la rueda motriz conmutada en (480, 300) bajo la bola y conecta el interruptor a ella.',
  ],
  zh: [
    '开关控制的轮子发射',
    '用手动开关启动电机轮，把下落的球向右弹出。',
    '把受控电机轮放在球下方的 (480, 300)，再把开关连到它。',
  ],
  ja: [
    'スイッチ式車輪で発射',
    '手動スイッチでモーター車輪をオンにし、落ちてくるボールを右へ飛ばします。',
    'スイッチ式モーター車輪をボールの下の (480, 300) に置き、スイッチを配線します。',
  ],
  ko: [
    '스위치 바퀴 발사',
    '수동 스위치로 모터 바퀴를 켜고 떨어지는 공을 오른쪽으로 날리세요.',
    '스위치 모터 바퀴를 공 아래 (480, 300)에 놓고 스위치를 연결하세요.',
  ],
  nb: [
    'Oppskyting med styrt hjul',
    'Slå på et motorhjul med den manuelle bryteren og send ballen som faller mot høyre.',
    'Plasser det styrte motorhjulet på (480, 300) under ballen og koble bryteren til det.',
  ],
};
