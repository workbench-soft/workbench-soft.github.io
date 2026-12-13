import type { PartTexts } from '../../../part-text-copy.ts';

export default {
  switchedBelt: ['开关式传送带', '收到信号时开始移动。'],
  switchedHamster: ['触发式仓鼠轮', '输入为 HIGH 时仓鼠奔跑，变为 LOW 时立即停下。'],
  switchedWheel: ['开关式电机轮', '收到信号时开始转动。'],
  andGate: ['AND 门', '需要两个不同输入都有信号才会启动。'],
  orGate: ['OR 门', '最多两个输入中任意一个有信号就会启动。'],
  xorGate: ['XOR 门', '需要连接两个输入；恰好一个为 HIGH 时才启动。'],
  nandGate: ['NAND 门', '需要连接两个输入；除非两者都为 HIGH，否则保持启动。'],
  norGate: ['NOR 门', '需要连接两个输入；两者都为 LOW 时才启动。'],
  notGate: ['NOT 门', '反转已连接的输入：输入开启前保持开启，输入开启后关闭。'],
  gearTorqueLight: ['轻型电机齿轮', '带动力的轴，目标转速 3 rad/s，扭矩上限 8 N m。'],
  gearTorqueHeavy: ['大扭矩电机齿轮', '带动力的轴，目标转速 3 rad/s，扭矩上限 240 N m。'],
  pulleyTorqueLight: ['轻型电机带轮', '带动力的轴，目标转速 3 rad/s，扭矩上限 8 N m。'],
  pulleyTorqueHeavy: ['大扭矩电机带轮', '带动力的轴，目标转速 3 rad/s，扭矩上限 240 N m。'],
  lightFrictionClutch: [
    '轻型摩擦离合器',
    'HIGH 时在离合器轴上为每条皮带接合最多 4 N m。超出的负载会打滑。LOW 或未接线时松开皮带，让负载自由滑行。',
  ],
  heavyFrictionClutch: [
    '重型摩擦离合器',
    'HIGH 时在离合器轴上为每条皮带接合最多 24 N m。超出的负载会打滑。LOW 或未接线时松开皮带，让负载自由滑行。',
  ],
} satisfies PartTexts;
