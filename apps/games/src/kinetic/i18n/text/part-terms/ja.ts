import type { PartTerms } from '../../../part-terms-copy.ts';

export default {
  parameters: {
    delayTicks: '遅延（60 ティック = 1 秒）',
    switchOn: 'スイッチの初期状態',
    driveSpeed: '駆動速度（rad/s）',
    driveTorque: '最大トルク（N m）',
    springFrequency: 'ばねの周波数（Hz）',
    springDamping: 'ばねの減衰比',
    slideTravel: '最大移動量（px）',
    slideSpeed: '移動速度（px/s）',
    slideForce: '最大の力（N）',
    winchSpeed: 'ケーブル速度（px/s）',
    winchForce: '最大引張力（N）',
    winchMinimum: 'ケーブルの最小目標長（px）',
    clutchTorque: 'ベルト 1 本あたりの最大クラッチトルク（N m）',
  },
  materials: {
    Brass: '真鍮',
    Wood: '木',
    Glass: 'ガラス',
    Steel: '鋼',
    Rubber: 'ゴム',
    Cork: 'コルク',
    Iron: '鉄',
    Brick: 'レンガ',
    Foam: 'フォーム',
    Ice: '氷',
    Felt: 'フェルト',
  },
} satisfies PartTerms;
