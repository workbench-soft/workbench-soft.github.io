import type en from './en.ts';

export default {
  candle: '양초',
  match: '성냥',
  fuse: '도화선',
  flint: '부싯돌',
  dynamite: '다이너마이트',
  powderKeg: '화약통',
  nitro: '니트로 병',
  rocket: '장난감 로켓',
  detonator: '누름식 기폭기',
  brickPanel: '벽돌 벽',
  plankWall: '판자 벽',
  candleDetail: '실행 내내 탑니다. 불꽃에 0.2초 닿은 불 부품은 불이 붙습니다.',
  matchDetail: '단단한 것에 세게 부딪히면 불이 붙고 4초 뒤 꺼집니다.',
  fuseDetail: '불꽃이 2.7초 동안 도화선을 따라가 끝에 닿은 것에 불을 붙입니다.',
  flintDetail: '세게 부딪히면 불똥이 튀어 {radius} px 안의 불 부품에 불을 붙입니다.',
  dynamiteDetail:
    '불이 붙고 1초 뒤, 또는 HIGH 신호를 받으면 바로 터집니다. 폭발은 {radius} px 안의 부품을 밀어내고 가까운 벽돌과 나무를 부숩니다.',
  powderKegDetail: '불이 붙고 0.5초 뒤 {radius} px 범위로 터집니다.',
  nitroDetail: '세게 부딪히거나 불이 닿으면 터집니다. 살살 다루세요.',
  rocketDetail: '불이 붙으면 1.5초 동안 앞코 방향으로 나아갑니다.',
  detonatorDetail: '{mass} kg 이상이 손잡이를 누르는 동안 HIGH를 보냅니다. 다이너마이트에 연결하세요.',
  brickPanelDetail: '가까운 강한 폭발에 구멍이 뚫립니다. 다른 충격에는 버팁니다.',
  plankWallDetail: '범위 안의 폭발에 산산조각 납니다. 불만으로는 부서지지 않습니다.',
} satisfies typeof en;
