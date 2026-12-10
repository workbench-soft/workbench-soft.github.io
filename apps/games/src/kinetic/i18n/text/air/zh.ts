import type en from './en.ts';

export default {
  bellows: '风箱',
  hotAirBalloon: '热气球',
  kettle: '水壶',
  detail: {
    bellows: '运动的物体落在上面时，喷嘴会吹出一股空气，持续 {seconds} 秒。',
    hotAirBalloon: '下方的火焰加热球内空气。{seconds} 秒后完全变热并上升，之后慢慢冷却。',
    kettle: '下方的火焰在 {seconds} 秒内把水烧开。之后只要火在燃烧，壶嘴就喷出蒸汽。',
  },
  bellowsPuff: {
    title: '风箱一吹',
    description: '吹灭蜡烛。球会自己落下。',
    hint: '把风箱放在球下方，喷嘴对准蜡烛。',
  },
  warmLift: {
    title: '热空气升起',
    description: '让热气球升到标记区域。',
    hint: '把蜡烛放在气球正下方，等它变热。',
  },
  steamRelay: {
    title: '蒸汽接力',
    description: '吹灭远处的蜡烛。近处的蜡烛已经点燃。',
    hint: '水壶的蒸汽把球推下架子。用风箱接住它。',
  },
} satisfies typeof en;
