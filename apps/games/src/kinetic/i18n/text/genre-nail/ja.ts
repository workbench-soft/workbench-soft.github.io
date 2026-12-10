import type en from './en.ts';

export default {
  nail: 'くぎ',
  plank: '板',
  looseWheel: 'フリーホイール',
  detail: {
    nail: '固定されていない部品の上に置きます。部品はくぎの周りを自由に回ります。くぎ 1 本で部品 1 つを留めます。',
    plank: '固定されていない板。端のハンドルをドラッグして長さを変えます。ロープは近い方の端に結ばれます。',
    looseWheel: 'モーターのない車輪。くぎに留めると中心の周りを回ります。',
  },
  plankLesson: {
    title: 'くぎに掛ける',
    description: '板の上のボールをバスケットに落としましょう。',
    hint: '板の左端の近くにくぎを置きます。長い側がピンまで下がり、ボールが転がります。',
  },
  wheelLesson: {
    title: '自由回転',
    description: '車輪をくぎで留め、落ちるボールを箱へはじきましょう。',
    hint: 'フリーホイールの中心にくぎを置きます。落ちずに回ります。',
  },
  combined: {
    title: 'つり橋',
    description: '板を支えて、ボールをバスケットへ転がしましょう。',
    hint: '板の左端をくぎで留め、右端にロープアンカーを結びます。',
  },
} satisfies typeof en;
