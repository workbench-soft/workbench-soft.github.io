import type en from './en.ts';

export default {
  wallSocket: '壁コンセント',
  powerStrip: '電源タップ',
  deskLamp: 'デスクランプ',
  toaster: 'トースター',
  vacuumCleaner: '掃除機',
  kitchenMixer: 'キッチンミキサー',
  electricMotor: '電動モーター',
  detail: {
    wallSocket: 'スイッチが入っている間、電気を送ります。動く物が当たるとスイッチが切り替わります。',
    powerStrip: 'どの入力線からの電気も、つないだすべての家電に送ります。',
    deskLamp: '電気が来ている間、光ります。光センサーが検知します。',
    toaster: '電気が来て 1 秒たつと、上に載った物を真上に跳ね上げます。',
    vacuumCleaner: '電気が来ている間、軽い物をノズルへ吸い寄せます。',
    kitchenMixer: '電気が来ている間、軸を速く弱く回します。ベルトでプーリーにつなぎます。',
    electricMotor: '電気が来ている間、ベルトをゆっくり強い力で回します。',
  },
  toast: {
    title: 'トースト発射',
    description: 'レンガを高い棚へ運びましょう。鉄球は落ちる途中でコンセントに当たります。',
    hint: 'レンガの下にトースターを置き、コンセントから配線します。',
  },
  sweep: {
    title: 'お掃除タイム',
    description: '1 つのコンセントで掃除機とミキサーの扇風機を動かします。コルク玉を掃除機まで運びましょう。',
    hint: '電源タップを置いてコンセントから配線し、タップから掃除機とミキサーへ配線します。',
  },
  plant: {
    title: 'リスの発電所',
    description: 'ティナが発電機を回します。その電気でコルク玉を棚から角へ吹き飛ばしましょう。',
    hint: '電動モーターを置き、ベルトで扇風機に、配線で電源タップにつなぎます。',
  },
} satisfies typeof en;
