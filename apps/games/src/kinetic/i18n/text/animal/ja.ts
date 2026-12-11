import type en from './en.ts';

export default {
  mouse: 'ネズミ',
  cat: 'ネコ',
  pedestrian: '歩行者',
  foodCan: 'キャットフード缶',
  canOpener: '缶切り',
  banana: 'バナナ',
  monkeyBike: '自転車のサル',
  curtain: 'カーテン',
  lizard: 'トカゲ',
  detail: {
    mouse: '見える一番近いチーズへ走り、見えるネコからは逃げます。ネコが通れないすき間もくぐれます。',
    cat: '見えるネズミを追いかけて飛びかかります。近くの速い物や爆発でしばらく逃げます。ネズミがいないと開いたエサへ歩きます。',
    pedestrian: 'まっすぐ歩き、壁で引き返します。強く着地すると、しばらく目を回して座り込みます。',
    foodCan: '閉じたキャットフード。缶切りで開くとネコが食べに来ます。',
    canOpener: '電気が来ている間、そばのキャットフード缶を開けます。',
    banana: 'サルはバナナが見えている間、力いっぱいペダルをこぎます。',
    monkeyBike: 'バナナが見えている間ペダルをこぎ、ベルトを回します。見えなくなると止まります。',
    curtain: '後ろにあるものを隠します。ロープを強く引くと、開いたままになります。',
    lizard: 'じっと座り、目の前の動く物を上と前へはじき飛ばしてから、少し休みます。',
  },
  bananaBike: {
    title: 'バナナ自転車',
    description: 'ボールを角まで吹き飛ばしましょう。',
    hint: 'サルはバナナが見えている間だけペダルをこぎます。',
  },
  lizardToss: {
    title: 'トカゲのはじき',
    description: 'ボールを高い棚に乗せましょう。',
    hint: 'トカゲは目の前の物をはじき飛ばします。',
  },
  curtainCall: {
    title: 'カーテンを開けて',
    description: 'ボールを角まで吹き飛ばしましょう。',
    hint: 'カーテンのロープにおもりを付けると一気に開き、サルにバナナが見えます。',
  },
  cheeseRun: {
    title: 'チーズまで走れ',
    description: 'ネズミを床の向こう端まで行かせましょう。',
    hint: 'ネズミは見えるチーズへ走ります。',
  },
  dinnerTime: {
    title: 'ごはんの時間',
    description: 'ネコをキャットフード缶まで連れてきましょう。',
    hint: '缶の横に缶切りを置き、コンセントから配線しましょう。',
  },
  wayHome: { title: '帰り道', description: '歩行者を床の左側へ戻しましょう。', hint: '歩行者は壁で引き返します。' },
  mouseHole: {
    title: 'ネズミの穴',
    description: 'ネズミをネコより先に向こう端まで逃がしましょう。',
    hint: '低い梁がすき間を作ります。ネズミは通れて、ネコは通れません。',
  },
} satisfies typeof en;
