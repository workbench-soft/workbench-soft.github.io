import type en from './en.ts';

export default {
  cannon: '大炮',
  toyGun: '玩具枪',
  springGlove: '弹簧拳套',
  latchHammer: '插销锤',
  cannonDetail: '火焰碰到点火孔或收到 HIGH 信号时射出一颗重炮弹，开炮时会后坐。',
  toyGunDetail: '扳机上的绳子绷紧时射出一颗弹珠。',
  springGloveDetail: '收到 HIGH 时向前出拳，收到 LOW 时收回。被它打到的东西算作命中。',
  latchHammerDetail: '由插销托住。收到 HIGH 后落下，砸向下方的东西。',
  launchSpeed: '出膛速度',
  launchAngle: '仰角',
} satisfies typeof en;
