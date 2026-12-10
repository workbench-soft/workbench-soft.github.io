import type en from './en.ts';

export default {
  cannon: '大砲',
  toyGun: 'おもちゃの銃',
  springGlove: 'バネのグローブ',
  latchHammer: 'ラッチハンマー',
  cannonDetail: '炎が点火口に触れるか HIGH 信号が来ると重い砲弾を1発撃つ。撃つと反動で下がる。',
  toyGunDetail: '引き金に結んだロープがぴんと張るとビー玉を1発撃つ。',
  springGloveDetail: 'HIGH でパンチを出し、LOW で戻る。当たったものはヒット扱いになる。',
  latchHammerDetail: 'ラッチで支えられている。HIGH で外れて落ち、下にあるものを打つ。',
  launchSpeed: '初速',
  launchAngle: '仰角',
} satisfies typeof en;
