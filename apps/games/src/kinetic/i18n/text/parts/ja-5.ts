import type { PartTexts } from '../../../part-text-copy.ts';

export default {
  switchedBelt: ['スイッチ式コンベア', '信号が届くと動き出します。'],
  switchedHamster: ['トリガー式ハムスター車輪', '入力が HIGH の間ハムスターが走り、LOW になるとすぐ止まります。'],
  switchedWheel: ['スイッチ式モーター車輪', '信号が届くと回り始めます。'],
  andGate: ['AND ゲート', '2 つの別々の入力から信号が届いてから作動します。'],
  orGate: ['OR ゲート', '最大 2 つの入力のどちらかが信号を送ると作動します。'],
  xorGate: ['XOR ゲート', '入力を 2 つつなぐ必要があります。ちょうど 1 つが HIGH のときだけ作動します。'],
  nandGate: ['NAND ゲート', '入力を 2 つつなぐ必要があります。両方が HIGH のとき以外は作動します。'],
  norGate: ['NOR ゲート', '入力を 2 つつなぐ必要があります。両方が LOW のときだけ作動します。'],
  notGate: ['NOT ゲート', 'つないだ入力を反転します。入力がオンになるまではオン、オンになるとオフです。'],
  gearTorqueLight: ['軽量モーター歯車', '動力付きの軸で、目標 3 rad/s、トルク上限 8 N m です。'],
  gearTorqueHeavy: ['高トルクモーター歯車', '動力付きの軸で、目標 3 rad/s、トルク上限 240 N m です。'],
  pulleyTorqueLight: ['軽量モータープーリー', '動力付きの軸で、目標 3 rad/s、トルク上限 8 N m です。'],
  pulleyTorqueHeavy: ['高トルクモータープーリー', '動力付きの軸で、目標 3 rad/s、トルク上限 240 N m です。'],
  lightFrictionClutch: [
    '軽量摩擦クラッチ',
    'HIGH でクラッチ軸のベルト 1 本あたり最大 4 N m をつなぎます。超えた負荷は滑ります。LOW か未接続の入力ではベルトを離し、荷物は惰性で自由に動きます。',
  ],
  heavyFrictionClutch: [
    '重量摩擦クラッチ',
    'HIGH でクラッチ軸のベルト 1 本あたり最大 24 N m をつなぎます。超えた負荷は滑ります。LOW か未接続の入力ではベルトを離し、荷物は惰性で自由に動きます。',
  ],
} satisfies PartTexts;
