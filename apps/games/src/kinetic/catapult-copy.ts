import { defineCopy } from './i18n/define.ts';

// Names, inspector text and lesson text for the W03 spring catapults.
export const catapultCopy = defineCopy(
  'catapult',
  {
    springCatapult: 'Spring catapult',
    longCatapult: 'Long-arm spring catapult',
    detail:
      'Held level until a HIGH release signal. The spring then swings the free end up with up to {torque} N m at up to {speed} rad/s, until the stop at {angle}°. Rearms on Reset.',
    summary: '{name} · {torque} N m · held until HIGH release · rearm on Reset',
    title: '{name} workshop',
    description: 'Release the wound catapult arm at the right moment so it throws the ball up into the receiver.',
    hint: 'Put the catapult under the ball, place a pressure plate below the weight, and wire the plate to the catapult.',
  },
  {
    ru: {
      springCatapult: 'Пружинная катапульта',
      longCatapult: 'Пружинная катапульта с длинным плечом',
      detail:
        'Удерживается горизонтально до сигнала HIGH. Затем пружина поднимает свободный конец с моментом до {torque} Н·м и скоростью до {speed} рад/с до упора на {angle}°. Взводится при сбросе.',
      summary: '{name} · {torque} Н·м · ждёт сигнала HIGH · взводится при сбросе',
      title: 'Мастерская: {name}',
      description: 'Отпустите взведённое плечо катапульты в нужный момент, чтобы оно подбросило шар в приёмник.',
      hint: 'Поставьте катапульту под шар, нажимную плиту под груз и соедините плиту с катапультой проводом.',
    },
    de: {
      springCatapult: 'Federkatapult',
      longCatapult: 'Federkatapult mit langem Arm',
      detail:
        'Bleibt waagerecht bis zu einem HIGH-Auslösesignal. Dann schwingt die Feder das freie Ende mit bis zu {torque} N m und {speed} rad/s nach oben bis zum Anschlag bei {angle}°. Spannt sich beim Zurücksetzen neu.',
      summary: '{name} · {torque} N m · wartet auf HIGH · spannt beim Zurücksetzen',
      title: 'Werkstatt: {name}',
      description:
        'Löse den gespannten Katapultarm im richtigen Moment, damit er die Kugel nach oben in den Empfänger wirft.',
      hint: 'Stell das Katapult unter die Kugel, eine Druckplatte unter das Gewicht und verdrahte die Platte mit dem Katapult.',
    },
    fr: {
      springCatapult: 'Catapulte à ressort',
      longCatapult: 'Catapulte à ressort à bras long',
      detail:
        'Reste à l’horizontale jusqu’à un signal HIGH de déclenchement. Le ressort lève alors l’extrémité libre avec jusqu’à {torque} N m et {speed} rad/s, jusqu’à la butée à {angle}°. Se réarme à la réinitialisation.',
      summary: '{name} · {torque} N m · attend HIGH · réarmée à la réinitialisation',
      title: 'Atelier : {name}',
      description: 'Libère le bras armé de la catapulte au bon moment pour qu’il lance la bille dans le réceptacle.',
      hint: 'Place la catapulte sous la bille, une plaque de pression sous le poids, puis relie la plaque à la catapulte.',
    },
    es: {
      springCatapult: 'Catapulta de resorte',
      longCatapult: 'Catapulta de resorte de brazo largo',
      detail:
        'Se mantiene horizontal hasta una señal HIGH de disparo. Luego el resorte eleva el extremo libre con hasta {torque} N m y {speed} rad/s, hasta el tope a {angle}°. Se rearma al reiniciar.',
      summary: '{name} · {torque} N m · espera HIGH · se rearma al reiniciar',
      title: 'Taller: {name}',
      description:
        'Suelta el brazo armado de la catapulta en el momento justo para que lance la bola hasta el receptor.',
      hint: 'Coloca la catapulta bajo la bola, una placa de presión bajo la pesa y conecta la placa a la catapulta.',
    },
    zh: {
      springCatapult: '弹簧投石器',
      longCatapult: '长臂弹簧投石器',
      detail:
        '收到 HIGH 释放信号前保持水平。随后弹簧以最高 {torque} N m、最高 {speed} rad/s 抬起自由端，直到 {angle}° 的止挡。重置时重新上弦。',
      summary: '{name} · {torque} N m · 等待 HIGH 释放 · 重置时重新上弦',
      title: '{name}工坊',
      description: '在合适时机释放上好弦的投石臂，把球抛进接收器。',
      hint: '把投石器放在球下方，把压力板放在砝码下方，再把压力板接线到投石器。',
    },
    ja: {
      springCatapult: 'ばねカタパルト',
      longCatapult: '長腕ばねカタパルト',
      detail:
        'HIGH の解放信号まで水平を保ちます。その後ばねが最大 {torque} N m、最大 {speed} rad/s で自由端を振り上げ、{angle}° のストッパーで止まります。リセットで再装填されます。',
      summary: '{name} · {torque} N m · HIGH で解放 · リセットで再装填',
      title: '{name}工房',
      description: '巻き上げたカタパルトの腕をちょうどよい瞬間に放ち、ボールを受け口へ投げ上げよう。',
      hint: 'ボールの下にカタパルト、おもりの下に感圧板を置き、感圧板をカタパルトに配線しよう。',
    },
    ko: {
      springCatapult: '용수철 투석기',
      longCatapult: '긴 팔 용수철 투석기',
      detail:
        'HIGH 해제 신호가 올 때까지 수평을 유지합니다. 그 뒤 용수철이 최대 {torque} N m, 최대 {speed} rad/s로 자유단을 들어 올려 {angle}° 멈춤쇠에서 멈춥니다. 초기화하면 다시 장전됩니다.',
      summary: '{name} · {torque} N m · HIGH 신호로 해제 · 초기화 시 재장전',
      title: '{name} 작업장',
      description: '장전된 투석기 팔을 알맞은 순간에 풀어 공을 받개 안으로 던지세요.',
      hint: '공 아래에 투석기를, 추 아래에 압력판을 두고 압력판을 투석기에 연결하세요.',
    },
    nb: {
      springCatapult: 'Fjærkatapult',
      longCatapult: 'Fjærkatapult med lang arm',
      detail:
        'Holdes vannrett til et HIGH-utløsersignal. Så svinger fjæren den frie enden opp med opptil {torque} N m og {speed} rad/s, til stoppet ved {angle}°. Spennes igjen ved tilbakestilling.',
      summary: '{name} · {torque} N m · venter på HIGH · spennes ved tilbakestilling',
      title: 'Verksted: {name}',
      description: 'Løs ut den spente katapultarmen i rett øyeblikk, så den kaster kula opp i mottakeren.',
      hint: 'Sett katapulten under kula, en trykkplate under loddet, og koble platen til katapulten.',
    },
  },
);
