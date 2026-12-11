import type { PartTerms } from '../../../part-terms-copy.ts';

export default {
  parameters: {
    delayTicks: '延迟（60 刻 = 1 秒）',
    switchOn: '开关初始状态',
    driveSpeed: '驱动速度（rad/s）',
    driveTorque: '最大扭矩（N m）',
    springFrequency: '弹簧频率（Hz）',
    springDamping: '弹簧阻尼比',
    slideTravel: '最大行程（px）',
    slideSpeed: '行程速度（px/s）',
    slideForce: '最大力（N）',
    winchSpeed: '缆绳速度（px/s）',
    winchForce: '最大拉力（N）',
    winchMinimum: '缆绳最小目标长度（px）',
    clutchTorque: '每条皮带的最大离合扭矩（N m）',
  },
  materials: {
    Brass: '黄铜',
    Wood: '木材',
    Glass: '玻璃',
    Steel: '钢',
    Rubber: '橡胶',
    Cork: '软木',
    Iron: '铁',
    Brick: '砖',
    Foam: '泡沫',
    Ice: '冰',
    Felt: '毛毡',
  },
} satisfies PartTerms;
