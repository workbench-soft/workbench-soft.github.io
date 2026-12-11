import type en from './en.ts';

export default {
  mouse: '老鼠',
  cat: '猫',
  pedestrian: '行人',
  foodCan: '猫粮罐头',
  canOpener: '开罐器',
  banana: '香蕉',
  monkeyBike: '骑车的猴子',
  curtain: '帘子',
  lizard: '蜥蜴',
  detail: {
    mouse: '跑向看得见的最近的奶酪，并躲开看得见的猫。它能钻过猫过不去的缝隙。',
    cat: '追赶看得见的老鼠并扑上去。附近快速飞来的物体或爆炸会吓跑它一阵子。没有老鼠时，它会走向打开的食物。',
    pedestrian: '一直往前走，碰到墙就掉头。重重落地后会晕乎乎地坐一会儿。',
    foodCan: '封着的猫粮。开罐器把它打开后，猫会过来吃。',
    canOpener: '通电时，打开身边的猫粮罐头。',
    banana: '猴子看得见香蕉时会使劲蹬车。',
    monkeyBike: '看得见香蕉时就蹬车，带动皮带转动。香蕉看不见了，它就停下。',
    curtain: '挡住后面的东西。猛拉一下绳子，帘子就会一直打开。',
    lizard: '待在原地，把面前松动的物体向上向前弹出去，然后休息一会儿。',
  },
  bananaBike: { title: '香蕉单车', description: '把球吹进角落。', hint: '猴子只有看得见香蕉时才会蹬车。' },
  lizardToss: { title: '蜥蜴一弹', description: '把球送上高处的架子。', hint: '蜥蜴会把面前的东西弹出去。' },
  curtainCall: {
    title: '拉开帘子',
    description: '把球吹进角落。',
    hint: '帘子绳上的重物猛地一拉就把帘子打开，猴子就看见香蕉了。',
  },
  cheeseRun: { title: '奶酪赛跑', description: '让老鼠跑到地面的另一头。', hint: '老鼠会跑向看得见的奶酪。' },
  dinnerTime: {
    title: '晚饭时间',
    description: '把猫引到猫粮罐头旁。',
    hint: '把开罐器放在罐头旁边，并从插座接线给它。',
  },
  wayHome: { title: '回家的路', description: '让行人回到地面的左边。', hint: '行人碰到墙就会掉头。' },
  mouseHole: {
    title: '老鼠洞',
    description: '让老鼠一路领先于猫跑到另一头。',
    hint: '低矮的横梁留出缝隙：老鼠能钻过去，猫不能。',
  },
} satisfies typeof en;
