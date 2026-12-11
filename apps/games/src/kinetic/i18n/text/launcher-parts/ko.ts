import type en from './en.ts';

export default {
  cannon: '대포',
  toyGun: '장난감 총',
  springGlove: '스프링 글러브',
  latchHammer: '걸쇠 망치',
  cannonDetail: '불꽃이 점화구에 닿거나 HIGH 신호가 오면 무거운 포탄을 한 발 쏩니다. 쏠 때 뒤로 밀립니다.',
  toyGunDetail: '방아쇠에 묶인 밧줄이 팽팽해지면 구슬을 한 발 쏩니다.',
  springGloveDetail: 'HIGH에서 앞으로 치고 LOW에서 돌아옵니다. 맞은 것은 적중으로 칩니다.',
  latchHammerDetail: '걸쇠가 붙잡고 있습니다. HIGH 신호가 오면 떨어져 아래에 있는 것을 칩니다.',
  launchSpeed: '발사 속도',
  launchAngle: '앙각',
} satisfies typeof en;
