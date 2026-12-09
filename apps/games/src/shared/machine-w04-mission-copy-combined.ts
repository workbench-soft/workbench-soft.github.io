import type { Lang } from './langs.ts';
import type { MissionText } from './machine-w04-mission-copy-training.ts';

export const REPELLED_PLATE_TEXT: Record<Lang, MissionText> = {
  en: [
    'Repelled weight plate',
    'Repel the iron weight onto a pressure plate. Its 2 kg load must start the motor wheel.',
    'Place the iron repeller at (320, 150) and the pressure switch at (470, 240). Wire the plate to the wheel.',
  ],
  ru: [
    'Отталкивание на нажимную плиту',
    'Оттолкните железный груз на нажимную плиту. Нагрузка 2 кг должна запустить колесо мотора.',
    'Поставьте отталкиватель для железа в (320, 150), датчик давления в (470, 240) и соедините плиту с колесом.',
  ],
  de: [
    'Abgestoßene Druckplatte',
    'Stoßen Sie das Eisengewicht auf eine Druckplatte. Seine Last von 2 kg muss das Antriebsrad starten.',
    'Setzen Sie den Eisenabstoßer auf (320, 150) und den Druckschalter auf (470, 240). Verbinden Sie die Platte mit dem Rad.',
  ],
  fr: [
    'Plaque de pression par répulsion',
    'Repoussez le poids en fer sur une plaque de pression. Sa charge de 2 kg doit démarrer la roue motrice.',
    'Placez le répulseur à fer en (320, 150) et le pressostat en (470, 240). Reliez la plaque à la roue.',
  ],
  es: [
    'Placa de presión por repulsión',
    'Repele la pesa de hierro sobre una placa de presión. Su carga de 2 kg debe arrancar la rueda motriz.',
    'Coloca el repulsor de hierro en (320, 150) y el interruptor de presión en (470, 240). Conecta la placa a la rueda.',
  ],
  zh: [
    '排斥到压力板',
    '把铁砝码排斥到压力板上。它的 2 kg 负载必须启动电机轮。',
    '把铁排斥器放在 (320, 150)，压力开关放在 (470, 240)，再把压力板连到轮子。',
  ],
  ja: [
    '反発で圧力プレート',
    '鉄のおもりを反発させて圧力プレートに乗せます。2 kg の荷重でモーター車輪を始動させてください。',
    '鉄用反発器を (320, 150)、圧力スイッチを (470, 240) に置き、プレートを車輪に配線します。',
  ],
  ko: [
    '반발로 누르는 압력판',
    '쇠 추를 밀어내 압력판 위에 올리세요. 2 kg 하중이 모터 바퀴를 돌려야 합니다.',
    '쇠 반발기를 (320, 150)에, 압력 스위치를 (470, 240)에 놓고 압력판을 바퀴에 연결하세요.',
  ],
  nb: [
    'Frastøtt trykkplate',
    'Frastøt jernloddet over på en trykkplate. Lasten på 2 kg skal starte motorhjulet.',
    'Plasser jernfrastøteren på (320, 150) og trykkbryteren på (470, 240). Koble platen til hjulet.',
  ],
};

export const BLOWN_DELAY_TEXT: Record<Lang, MissionText> = {
  en: [
    'Blown delay switch',
    'Blow the ball into a limit switch, then start the motor wheel after a 0.1 s delay.',
    'Place the narrow blower at (310, 130), the limit switch at (520, 175) and the fast timer at (420, 60). Wire switch → timer → wheel.',
  ],
  ru: [
    'Выдув с задержкой',
    'Сдуйте шар на концевой выключатель, затем запустите колесо мотора с задержкой 0,1 с.',
    'Поставьте узкий вентилятор в (310, 130), концевой выключатель в (520, 175) и быстрый таймер в (420, 60). Соедините: выключатель → таймер → колесо.',
  ],
  de: [
    'Geblasener Verzögerungsschalter',
    'Blasen Sie die Kugel gegen einen Endschalter und starten Sie das Antriebsrad nach 0,1 s Verzögerung.',
    'Setzen Sie das schmale Gebläse auf (310, 130), den Endschalter auf (520, 175) und den schnellen Timer auf (420, 60). Verdrahten Sie Schalter → Timer → Rad.',
  ],
  fr: [
    'Interrupteur soufflé temporisé',
    'Soufflez la balle contre un interrupteur de fin de course, puis démarrez la roue motrice après 0,1 s.',
    'Placez le souffleur étroit en (310, 130), l’interrupteur en (520, 175) et la minuterie rapide en (420, 60). Câblez interrupteur → minuterie → roue.',
  ],
  es: [
    'Interruptor soplado con retardo',
    'Sopla la bola contra un final de carrera y arranca la rueda motriz tras un retardo de 0,1 s.',
    'Coloca el soplador estrecho en (310, 130), el final de carrera en (520, 175) y el temporizador rápido en (420, 60). Conecta interruptor → temporizador → rueda.',
  ],
  zh: [
    '吹送延时开关',
    '把球吹到限位开关上，然后延时 0.1 秒启动电机轮。',
    '把窄吹风机放在 (310, 130)，限位开关放在 (520, 175)，快速定时器放在 (420, 60)。连线：开关 → 定时器 → 轮子。',
  ],
  ja: [
    '送風と遅延スイッチ',
    'ボールを吹いてリミットスイッチに当て、0.1 秒の遅延後にモーター車輪を始動させます。',
    '細い送風機を (310, 130)、リミットスイッチを (520, 175)、高速タイマーを (420, 60) に置きます。スイッチ → タイマー → 車輪の順に配線します。',
  ],
  ko: [
    '바람과 지연 스위치',
    '바람으로 공을 리밋 스위치에 보내고 0.1초 지연 후 모터 바퀴를 돌리세요.',
    '좁은 송풍기를 (310, 130)에, 리밋 스위치를 (520, 175)에, 빠른 타이머를 (420, 60)에 놓으세요. 스위치 → 타이머 → 바퀴로 연결하세요.',
  ],
  nb: [
    'Blåst forsinkelsesbryter',
    'Blås ballen inn i en endebryter, og start motorhjulet etter 0,1 s forsinkelse.',
    'Plasser den smale vifta på (310, 130), endebryteren på (520, 175) og den raske timeren på (420, 60). Koble bryter → timer → hjul.',
  ],
};
