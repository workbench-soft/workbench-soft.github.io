import type en from './en.ts';

export default {
  mouse: '생쥐',
  cat: '고양이',
  pedestrian: '보행자',
  foodCan: '고양이 사료 캔',
  canOpener: '캔 따개',
  banana: '바나나',
  monkeyBike: '자전거 탄 원숭이',
  curtain: '커튼',
  lizard: '도마뱀',
  detail: {
    mouse:
      '보이는 가장 가까운 치즈로 달려가고, 보이는 고양이에게서는 도망칩니다. 고양이가 못 지나가는 틈도 지나갑니다.',
    cat: '보이는 생쥐를 쫓아가 덮칩니다. 가까이에서 빠른 물체나 폭발이 있으면 한동안 겁먹고 달아납니다. 생쥐가 없으면 열린 먹이로 걸어갑니다.',
    pedestrian: '똑바로 걷다가 벽에서 돌아섭니다. 세게 떨어지면 한동안 어지러워 앉아 있습니다.',
    foodCan: '닫힌 고양이 사료입니다. 캔 따개가 열면 고양이가 먹으러 옵니다.',
    canOpener: '전기가 들어오는 동안 옆의 사료 캔을 엽니다.',
    banana: '원숭이는 바나나가 보이는 동안 힘껏 페달을 밟습니다.',
    monkeyBike: '바나나가 보이는 동안 페달을 밟아 벨트를 돌립니다. 바나나가 안 보이면 멈춥니다.',
    curtain: '뒤에 있는 것을 가립니다. 줄을 세게 당기면 계속 열려 있습니다.',
    lizard: '가만히 앉아 있다가 앞에 놓인 물체를 위와 앞으로 튕겨 내고 잠시 쉽니다.',
  },
  bananaBike: {
    title: '바나나 자전거',
    description: '공을 구석으로 불어 보내세요.',
    hint: '원숭이는 바나나가 보일 때만 페달을 밟습니다.',
  },
  lizardToss: {
    title: '도마뱀 던지기',
    description: '공을 높은 선반 위로 올리세요.',
    hint: '도마뱀은 앞에 있는 것을 튕겨 냅니다.',
  },
  curtainCall: {
    title: '커튼을 열어라',
    description: '공을 구석으로 불어 보내세요.',
    hint: '커튼 줄에 매단 추가 확 당겨 커튼을 열면 원숭이가 바나나를 봅니다.',
  },
  cheeseRun: {
    title: '치즈 달리기',
    description: '생쥐를 바닥 반대편 끝까지 보내세요.',
    hint: '생쥐는 보이는 치즈로 달려갑니다.',
  },
  dinnerTime: {
    title: '저녁 시간',
    description: '고양이를 사료 캔까지 데려오세요.',
    hint: '캔 옆에 캔 따개를 두고 콘센트에서 전선을 연결하세요.',
  },
  wayHome: {
    title: '집으로 가는 길',
    description: '보행자를 바닥 왼쪽으로 돌려보내세요.',
    hint: '보행자는 벽에서 돌아섭니다.',
  },
  mouseHole: {
    title: '쥐구멍',
    description: '생쥐가 끝까지 고양이보다 앞서게 하세요.',
    hint: '낮은 들보가 틈을 남깁니다. 생쥐는 지나가고 고양이는 못 지나갑니다.',
  },
} satisfies typeof en;
