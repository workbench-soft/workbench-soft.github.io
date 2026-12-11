import { defineCopy } from '../kinetic/i18n/define.ts';

export const combinedDeviceCopy = defineCopy(
  'combined-device-missions',
  {
    loaderTitle: 'Automatic conveyor loader',
    loaderDescription: 'The falling brass ball triggers the delay relay. Carry that same ball to the receiver.',
    loaderHint: 'Put the conveyor at (480, 350). Wire beam → delay relay → conveyor.',
    sorterTitle: 'Size-sorting gate',
    sorterDescription: 'Catch the glass marble below the gate and leave the larger bowling ball resting in its jaws.',
    sorterHint:
      'Set the sizing slot at (480, 300) and the padded basket at (515, 420). The marble reaches the slot first.',
  },
  {
    ru: {
      loaderTitle: 'Автоматический конвейерный погрузчик',
      loaderDescription:
        'Падающий латунный шар должен включить реле задержки. Затем конвейер доставит этот шар к приёмнику.',
      loaderHint:
        'Поставьте реле рядом с датчиком, а конвейер под шаром в (480, 350). Соедините датчик → реле → конвейер.',
      sorterTitle: 'Ворота сортировки по размеру',
      sorterDescription: 'Поймайте стеклянный шарик под воротами и оставьте большой шар для боулинга в их створках.',
      sorterHint:
        'Поставьте калибровочный проём в (480, 300), а мягкую корзину в (515, 420). Шарик первым достигнет проёма.',
    },
    de: {
      loaderTitle: 'Automatische Förderanlage',
      loaderDescription:
        'Die fallende Messingkugel soll das Zeitrelais auslösen. Das Förderband bringt dieselbe Kugel zum Auffangpunkt.',
      loaderHint:
        'Setze das Relais neben die Lichtschranke und das Förderband unter die Kugel auf (480, 350). Verdrahte Lichtschranke → Relais → Förderband.',
      sorterTitle: 'Größensortiertor',
      sorterDescription:
        'Fange die Glasmurmel unter dem Tor auf. Die größere Bowlingkugel soll zwischen den Führungen liegen bleiben.',
      sorterHint:
        'Setze den Sortierschlitz auf (480, 300) und den gepolsterten Korb auf (515, 420). Die Murmel kommt zuerst am Schlitz an.',
    },
    fr: {
      loaderTitle: 'Chargeur automatique à convoyeur',
      loaderDescription:
        'La boule en laiton qui tombe doit déclencher le relais temporisé. Le convoyeur transporte ensuite cette même boule jusqu’à la cible.',
      loaderHint:
        'Place le relais près du faisceau et le convoyeur sous la boule en (480, 350). Relie faisceau → relais → convoyeur.',
      sorterTitle: 'Porte de tri par taille',
      sorterDescription:
        'Récupère la bille en verre sous la porte et laisse la grosse boule de bowling reposer entre les mâchoires.',
      sorterHint:
        'Place la fente de tri en (480, 300) et le panier rembourré en (515, 420). La bille atteint la fente en premier.',
    },
    es: {
      loaderTitle: 'Cargador automático con cinta',
      loaderDescription:
        'Haz que la bola de latón active el relé temporizado al caer. La cinta debe llevar esa misma bola hasta el receptor.',
      loaderHint: 'Coloca el relé junto al haz y la cinta bajo la bola en (480, 350). Conecta haz → relé → cinta.',
      sorterTitle: 'Compuerta de clasificación por tamaño',
      sorterDescription:
        'Recoge la canica de vidrio debajo de la compuerta y deja que la bola de bolos repose entre sus mordazas.',
      sorterHint:
        'Coloca la ranura en (480, 300) y la cesta acolchada en (515, 420). La canica llega primero a la ranura.',
    },
    zh: {
      loaderTitle: '自动输送装载机',
      loaderDescription: '让下落的黄铜球触发延时继电器。输送带随后必须把同一个球送到接收点。',
      loaderHint: '把继电器放在光束旁，把输送带放在球下方 (480, 350)。接线顺序：光束 → 继电器 → 输送带。',
      sorterTitle: '尺寸分选门',
      sorterDescription: '在门下接住玻璃珠，并让较大的保龄球停在两侧夹口之间。',
      sorterHint: '把分选槽放在 (480, 300)，软垫篮放在 (515, 420)。玻璃珠会先到达槽口。',
    },
    ja: {
      loaderTitle: 'コンベヤ式自動ローダー',
      loaderDescription: '落下する真ちゅう球で遅延リレーを作動させ、その球をコンベヤで受け取り地点まで運ぼう。',
      loaderHint:
        'リレーを光センサーの横に、コンベヤを球の真下 (480, 350) に置こう。センサー → リレー → コンベヤの順につなごう。',
      sorterTitle: 'サイズ選別ゲート',
      sorterDescription: 'ゲートの下でガラス玉を受け止め、大きなボウリング球はゲートの両側に支えられた状態にしよう。',
      sorterHint: '選別スロットを (480, 300)、クッション付きバスケットを (515, 420) に置こう。ガラス玉が先に着く。',
    },
    ko: {
      loaderTitle: '자동 컨베이어 적재기',
      loaderDescription:
        '떨어지는 황동 공으로 지연 릴레이를 작동시키세요. 컨베이어가 그 공을 도착 지점까지 운반해야 합니다.',
      loaderHint:
        '릴레이를 광선 옆에, 컨베이어를 공 아래 (480, 350)에 놓으세요. 광선 → 릴레이 → 컨베이어 순서로 연결하세요.',
      sorterTitle: '크기 분류 게이트',
      sorterDescription: '게이트 아래에서 유리구슬을 받고 더 큰 볼링공은 게이트의 양쪽 턱에 얹어 두세요.',
      sorterHint: '분류 틈은 (480, 300)에, 완충 바구니는 (515, 420)에 놓으세요. 유리구슬이 먼저 틈에 도착합니다.',
    },
    nb: {
      loaderTitle: 'Automatisk transportbåndslaster',
      loaderDescription:
        'La den fallende messingkulen utløse tidsreleet. Transportbåndet skal føre den samme kulen til mottaket.',
      loaderHint:
        'Sett releet ved lysstrålen og transportbåndet rett under kulen på (480, 350). Koble lysstråle → relé → transportbånd.',
      sorterTitle: 'Port for størrelsessortering',
      sorterDescription: 'Fang glasskulen under porten, og la den større bowlingkulen bli liggende mellom kjevene.',
      sorterHint:
        'Sett sorteringsspalten på (480, 300) og den polstrede kurven på (515, 420). Glasskulen når spalten først.',
    },
  },
);
