import type en from './en.ts';

export default {
  wallSocket: '벽 콘센트',
  powerStrip: '멀티탭',
  deskLamp: '책상 램프',
  toaster: '토스터',
  vacuumCleaner: '진공청소기',
  kitchenMixer: '주방 믹서',
  electricMotor: '전기 모터',
  detail: {
    wallSocket: '스위치가 켜져 있는 동안 전기를 보냅니다. 움직이는 물체가 부딪히면 스위치가 바뀝니다.',
    powerStrip: '어느 입력선의 전기든 연결된 모든 기기로 보냅니다.',
    deskLamp:
      '전기가 있고 스위치가 켜져 있는 동안 갓에서 빛납니다. 줄이 로프로 확 당겨지면 스위치가 바뀝니다. 빛 센서가 빛줄기를 감지합니다.',
    toaster: '전기가 들어오고 1초 뒤 위에 놓인 물체를 위로 튕겨 올립니다.',
    vacuumCleaner: '전기가 있는 동안 가벼운 물체를 노즐 쪽으로 끌어당깁니다.',
    kitchenMixer: '전기가 있는 동안 축을 빠르지만 약하게 돌립니다. 벨트로 풀리에 연결하세요.',
    electricMotor: '전기가 있는 동안 벨트를 천천히 강한 힘으로 돌립니다.',
  },
  toast: {
    title: '토스트 발사',
    description: '벽돌을 높은 선반으로 옮기세요. 쇠공이 떨어지면서 콘센트를 칩니다.',
    hint: '벽돌 아래에 토스터를 두고 콘센트에서 선을 연결하세요.',
  },
  sweep: {
    title: '깨끗한 청소',
    description: '콘센트 하나로 진공청소기와 믹서 선풍기를 모두 돌려야 합니다. 코르크 공을 청소기까지 옮기세요.',
    hint: '멀티탭을 두고 콘센트에서 연결한 뒤, 멀티탭에서 청소기와 믹서로 연결하세요.',
  },
  plant: {
    title: '다람쥐 발전소',
    description: '티나가 발전기를 돌립니다. 그 전기로 코르크 공을 선반에서 구석으로 날려 보내세요.',
    hint: '전기 모터를 두고 벨트로 선풍기에, 선으로 멀티탭에 연결하세요.',
  },
  cord: {
    title: '줄을 당겨요',
    description: '책상 램프가 꺼져 있습니다. 램프를 켜서 빛이 빛 센서에 닿게 하세요.',
    hint: '콘센트에서 램프로 선을 연결하고, 쇠공을 로프로 램프에 매다세요. 공이 떨어지면 줄이 당겨집니다.',
  },
} satisfies typeof en;
