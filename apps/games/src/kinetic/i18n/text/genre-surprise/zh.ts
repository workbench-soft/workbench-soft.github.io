import type en from './en.ts';

export default {
  scissors: '剪刀',
  needle: '针',
  jackBox: '惊吓盒',
  delayBox: '延时盒',
  windupToy: '发条玩具',
  kettle: '水壶',
  detail: {
    scissors: '只剪一次：收到 HIGH 或运动部件压住把手时。剪断刀口处的绳子，并能扎破气球。皮带太结实，剪不断。',
    needle: '固定的针。碰到它的气球会破。',
    jackBox: '用皮带带动。转半圈后弹簧弹出，把前方的东西推飞。易碎物会碎。翻转后向左弹。',
    delayBox: '用皮带带动。转 3 圈后盖子打开，把上方的东西抛起。',
    windupToy: '行驶 5 秒后停下。翻转后向左行驶。',
    kettle: '放在火焰上方。2 秒后冒汽鸣笛并发出 HIGH。',
  },
  scissorsLesson: {
    title: '咔嚓',
    description: '让球在绳上荡起来，再把它投进篮子。',
    hint: '把球系到挂点上。把剪刀放在绳子上，并把传感器接到剪刀。',
  },
  needleLesson: {
    title: '气球破了',
    description: '在气球飞走前扎破它。',
    hint: '把针放在气球上方。',
  },
  jackLesson: {
    title: '惊喜！',
    description: '打碎花瓶。',
    hint: '把惊吓盒放在花瓶左边，用皮带连到电机皮带轮。',
  },
  delayLesson: {
    title: '转三圈',
    description: '把球抛过墙落进篮子。',
    hint: '把延时盒放在球下方，用皮带连到电机皮带轮。',
  },
  windupLesson: {
    title: '上好发条',
    description: '把球推下架子，落进篮子。',
    hint: '把发条玩具放在架子上，球的左边。',
  },
  combined: {
    title: '下午茶',
    description: '打碎花瓶。蜡烛会加热水壶。',
    hint: '把水壶接到开关皮带轮，再用皮带把皮带轮连到花瓶左边的惊吓盒。',
  },
} satisfies typeof en;
