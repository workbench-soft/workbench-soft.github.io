import { defineCopy } from './i18n/define.ts';

// Names, inspector text and lesson text for the W03 slack pulley blocks.
export const slackHoistCopy = defineCopy(
  'slack-hoist',
  {
    slackLiftingBlock: 'Slack lifting block',
    slackRatioLift: 'Slack two-strand block',
    detail:
      '{ratio}:1 block with {slack} px of loose rope. Loads move freely until the rope is taut, then the heavier side lifts the other. The rope pulls but doesn’t push.',
    title: '{name} workshop',
    description: 'Let the iron weight drop through the loose rope until it tightens, then lift the ball off its ledge.',
    hint: 'Put the block above both loads. Connect the weight on the left and the ball on the right.',
  },
  {
    ru: {
      slackLiftingBlock: 'Подъёмный блок со слабиной',
      slackRatioLift: 'Двухпрядный блок со слабиной',
      detail:
        'Блок {ratio}:1 с {slack} px слабины. Грузы движутся свободно, пока верёвка не натянется, затем более тяжёлая сторона поднимает другую. Верёвка тянет, но не толкает.',
      title: 'Мастерская: {name}',
      description:
        'Дайте железному грузу упасть на слабой верёвке, пока она не натянется, а затем поднимите шар с уступа.',
      hint: 'Поставьте блок над обоими грузами. Подключите груз слева и шар справа.',
    },
    de: {
      slackLiftingBlock: 'Hebeblock mit Durchhang',
      slackRatioLift: 'Zweisträngiger Block mit Durchhang',
      detail:
        '{ratio}:1-Block mit {slack} px losem Seil. Die Lasten bewegen sich frei, bis das Seil straff ist; dann hebt die schwerere Seite die andere. Das Seil zieht, drückt aber nicht.',
      title: 'Werkstatt: {name}',
      description:
        'Lass das Eisengewicht am losen Seil fallen, bis es sich strafft, und heb dann die Kugel von ihrem Sims.',
      hint: 'Setz den Block über beide Lasten. Verbinde das Gewicht links und die Kugel rechts.',
    },
    fr: {
      slackLiftingBlock: 'Palan à mou',
      slackRatioLift: 'Moufle double à mou',
      detail:
        'Moufle {ratio}:1 avec {slack} px de corde lâche. Les charges bougent librement jusqu’à ce que la corde se tende, puis le côté le plus lourd soulève l’autre. La corde tire mais ne pousse pas.',
      title: 'Atelier : {name}',
      description:
        'Laisse tomber le poids en fer le long de la corde lâche jusqu’à ce qu’elle se tende, puis soulève la bille de son rebord.',
      hint: 'Place la moufle au-dessus des deux charges. Relie le poids à gauche et la bille à droite.',
    },
    es: {
      slackLiftingBlock: 'Polipasto con holgura',
      slackRatioLift: 'Polipasto doble con holgura',
      detail:
        'Bloque {ratio}:1 con {slack} px de cuerda floja. Las cargas se mueven libremente hasta que la cuerda se tensa; luego el lado más pesado levanta al otro. La cuerda tira, pero no empuja.',
      title: 'Taller: {name}',
      description:
        'Deja caer la pesa de hierro con la cuerda floja hasta que se tense y luego levanta la bola de su repisa.',
      hint: 'Pon el bloque sobre ambas cargas. Conecta la pesa a la izquierda y la bola a la derecha.',
    },
    zh: {
      slackLiftingBlock: '带松弛绳的起重滑轮',
      slackRatioLift: '带松弛绳的双股滑轮组',
      detail:
        '{ratio}:1 滑轮组，带 {slack} px 松弛绳。绳子拉紧前两侧负载可自由移动，拉紧后较重一侧提起另一侧。绳子只拉不推。',
      title: '{name}工坊',
      description: '让铁砝码沿松弛的绳子下落，直到绳子拉紧，再把球从台面上提起。',
      hint: '把滑轮组放在两个负载上方。左侧连接砝码，右侧连接球。',
    },
    ja: {
      slackLiftingBlock: 'たるみ付き吊り滑車',
      slackRatioLift: 'たるみ付き二本掛け滑車',
      detail:
        '{ratio}:1 の滑車で、ロープに {slack} px のたるみがあります。ロープが張るまで荷物は自由に動き、張ると重い側がもう一方を持ち上げます。ロープは引くだけで押しません。',
      title: '{name}工房',
      description: 'たるんだロープが張るまで鉄のおもりを落とし、そのままボールを台から持ち上げよう。',
      hint: '滑車を両方の荷物の上に置こう。左におもり、右にボールをつなごう。',
    },
    ko: {
      slackLiftingBlock: '느슨한 줄 도르래',
      slackRatioLift: '느슨한 두 가닥 도르래',
      detail:
        '{slack} px 느슨한 줄이 있는 {ratio}:1 도르래입니다. 줄이 팽팽해질 때까지 짐은 자유롭게 움직이고, 그 뒤 무거운 쪽이 다른 쪽을 들어 올립니다. 줄은 당기기만 하고 밀지 않습니다.',
      title: '{name} 작업장',
      description: '느슨한 줄이 팽팽해질 때까지 쇠추를 떨어뜨린 뒤 공을 받침대에서 들어 올리세요.',
      hint: '도르래를 두 짐 위에 두세요. 왼쪽에는 추를, 오른쪽에는 공을 연결하세요.',
    },
    nb: {
      slackLiftingBlock: 'Løfteblokk med slakk',
      slackRatioLift: 'Tostrengs blokk med slakk',
      detail:
        '{ratio}:1-blokk med {slack} px slakt tau. Lastene beveger seg fritt til tauet strammes, så løfter den tyngste siden den andre. Tauet drar, men skyver ikke.',
      title: 'Verksted: {name}',
      description: 'La jernloddet falle i det slakke tauet til det strammes, og løft så kula opp fra hylla.',
      hint: 'Sett blokken over begge lastene. Koble loddet til venstre og kula til høyre.',
    },
  },
);
