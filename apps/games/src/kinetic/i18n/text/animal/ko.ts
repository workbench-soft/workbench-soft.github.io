import type en from './en.ts';

export default {
  mouse: '생쥐',
  cat: '고양이',
  pedestrian: '보행자',
  foodCan: '고양이 사료 캔',
  canOpener: '캔 따개',
  detail: {
    mouse:
      '보이는 가장 가까운 치즈로 달려가고, 보이는 고양이에게서는 도망칩니다. 고양이가 못 지나가는 틈도 지나갑니다.',
    cat: '보이는 생쥐를 쫓아가 덮칩니다. 가까이에서 빠른 물체나 폭발이 있으면 한동안 겁먹고 달아납니다. 생쥐가 없으면 열린 먹이로 걸어갑니다.',
    pedestrian: '똑바로 걷다가 벽에서 돌아섭니다. 세게 떨어지면 한동안 어지러워 앉아 있습니다.',
    foodCan: '닫힌 고양이 사료입니다. 캔 따개가 열면 고양이가 먹으러 옵니다.',
    canOpener: '전기가 들어오는 동안 옆의 사료 캔을 엽니다.',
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
