import type en from './en.ts';

export default {
  scissors: 'はさみ',
  needle: '針',
  jackBox: 'びっくり箱',
  delayBox: '遅延ボックス',
  windupToy: 'ぜんまいおもちゃ',
  kettle: 'やかん',
  detail: {
    scissors:
      '一度だけ切ります。HIGH を受けたときか、動く部品が取っ手を押したときです。刃の位置のロープを切り、風船を割ります。ベルトは硬くて切れません。',
    needle: '固定された針です。触れた風船は割れます。',
    jackBox:
      'ベルトで回します。半回転でばねが飛び出し、前にある物をはじき飛ばします。壊れ物は割れます。反転すると左に向きます。',
    delayBox: 'ベルトで回します。3 回転でふたが開き、上にある物を投げ上げます。',
    windupToy: '5 秒走って止まります。反転すると左に走ります。',
    kettle: '火の上に置きます。2 秒で湯気を上げて鳴り、HIGH を送ります。',
  },
  scissorsLesson: {
    title: 'チョキン',
    description: 'ロープで球を振り、かごに落としましょう。',
    hint: '球をアンカーにつなぎます。はさみをロープに置き、センサーを配線します。',
  },
  needleLesson: {
    title: '風船パン',
    description: '風船が飛んでいく前に割りましょう。',
    hint: '針を風船の上に置きます。',
  },
  jackLesson: {
    title: 'びっくり！',
    description: '花瓶を割りましょう。',
    hint: 'びっくり箱を花瓶の左に置き、ベルトでモーター滑車につなぎます。',
  },
  delayLesson: {
    title: '3 回転',
    description: '球を壁の向こうのかごに投げ入れましょう。',
    hint: '遅延ボックスを球の下に置き、ベルトでモーター滑車につなぎます。',
  },
  windupLesson: {
    title: 'ぜんまいを巻いて',
    description: '球を棚から押してかごに入れましょう。',
    hint: 'ぜんまいおもちゃを棚の上、球の左に置きます。',
  },
  combined: {
    title: 'ティータイム',
    description: '花瓶を割りましょう。ろうそくがやかんを温めます。',
    hint: 'やかんをスイッチ付き滑車に配線し、滑車をベルトで花瓶の左のびっくり箱につなぎます。',
  },
} satisfies typeof en;
