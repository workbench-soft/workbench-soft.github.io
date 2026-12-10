import type en from './en.ts';

export default {
  candle: 'ろうそく',
  match: 'マッチ',
  fuse: '導火線',
  flint: '火打ち石',
  dynamite: 'ダイナマイト',
  powderKeg: '火薬だる',
  nitro: 'ニトロの瓶',
  rocket: 'おもちゃのロケット',
  detonator: '押し込み式起爆装置',
  brickPanel: 'れんがの壁',
  plankWall: '板の壁',
  candleDetail: '実行中ずっと燃えます。炎に 0.2 秒触れた火のパーツは燃え始めます。',
  matchDetail: '硬い物に強く当たると火がつき、4 秒で燃え尽きます。',
  fuseDetail: '炎が 2.7 秒で線を走り、端に触れている物に火をつけます。',
  flintDetail: '強く打つと火花が飛び、{radius} px 以内の火のパーツに火をつけます。',
  dynamiteDetail:
    '火がついて 1 秒後、または HIGH 信号ですぐに爆発します。爆発は {radius} px 以内のパーツを押し飛ばし、近くのれんがと木を壊します。',
  powderKegDetail: '火がついて 0.5 秒後に爆発します。爆発の範囲は {radius} px です。',
  nitroDetail: '強い衝撃か火に触れると爆発します。そっと扱いましょう。',
  rocketDetail: '火がつくと 1.5 秒間、先端の向きに進みます。',
  detonatorDetail: '{mass} kg 以上がハンドルを押している間 HIGH を送ります。ダイナマイトにつなぎましょう。',
  brickPanelDetail: '近くの強い爆発で穴があきます。ほかの衝撃では倒れません。',
  plankWallDetail: '届く範囲の爆発で木っ端みじんになります。火だけでは壊れません。',
} satisfies typeof en;
