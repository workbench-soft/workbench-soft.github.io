import type en from './en.ts';

export default {
  nail: '钉子',
  plank: '木板',
  looseWheel: '自由轮',
  detail: {
    nail: '放在未固定的零件上。零件绕钉子自由转动。一颗钉子只固定一个零件。',
    plank: '未固定的木板。拖动端点把手可改变长度。绳子系在较近的一端。',
    looseWheel: '没有电机的轮子。钉上钉子后绕中心转动。',
  },
  plankLesson: {
    title: '挂在钉子上',
    description: '让球从木板滚进篮子。',
    hint: '把钉子放在木板左端附近。长的一侧落到桩上，球就滚下去。',
  },
  wheelLesson: {
    title: '自由转动',
    description: '钉住轮子，让下落的球从它上面弹进箱子。',
    hint: '把钉子放在自由轮的中心。它会转动而不是掉落。',
  },
  combined: {
    title: '吊桥',
    description: '托住木板，让球滚进篮子。',
    hint: '先钉住木板左端，再把绳锚系到木板右端。',
  },
} satisfies typeof en;
