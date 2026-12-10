import type en from './en.ts';

export default {
  mouse: '老鼠',
  cat: '猫',
  pedestrian: '行人',
  foodCan: '猫粮罐头',
  canOpener: '开罐器',
  detail: {
    mouse: '跑向看得见的最近的奶酪，并躲开看得见的猫。它能钻过猫过不去的缝隙。',
    cat: '追赶看得见的老鼠并扑上去。附近快速飞来的物体或爆炸会吓跑它一阵子。没有老鼠时，它会走向打开的食物。',
    pedestrian: '一直往前走，碰到墙就掉头。重重落地后会晕乎乎地坐一会儿。',
    foodCan: '封着的猫粮。开罐器把它打开后，猫会过来吃。',
    canOpener: '通电时，打开身边的猫粮罐头。',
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
