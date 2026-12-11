import type en from './en.ts';

export default {
  laser: '레이저',
  flashlight: '손전등',
  sunWindow: '햇빛 창문',
  mirror: '거울',
  prism: '프리즘',
  lightSensor: '빛 센서',
  solarPanel: '태양광 패널',
  magnifier: '돋보기',
  detail: {
    laser: '전기가 들어오는 동안 곧은 빛줄기를 쏩니다.',
    flashlight: '빛줄기 세 개로 원뿔 모양을 비춥니다. 움직이는 물체가 버튼을 치면 계속 켜져 있습니다.',
    sunWindow: '창문에서 햇빛이 평행한 빛줄기 세 개로 내려옵니다.',
    mirror: '양쪽 면 모두 빛을 반사합니다.',
    prism: '빛줄기를 둘로 나누고 원래 길에서 {split} 라디안씩 벌립니다.',
    lightSensor: '빛이 닿는 동안 신호를 보냅니다.',
    solarPanel: '빛이 닿는 동안 연결된 기기에 전기를 보냅니다.',
    magnifier: '빛을 {focal} px 떨어진 초점에 모읍니다. 초점의 타는 부품은 {seconds}초 뒤 불이 붙습니다.',
  },
  mirrorTrick: {
    title: '거울 묘기',
    description: '벽 뒤의 센서를 밝히세요. 콘센트는 이미 켜져 있습니다.',
    hint: '레이저를 놓고 콘센트에서 선을 연결한 뒤 거울을 센서 쪽으로 돌리세요.',
  },
  burningGlass: {
    title: '돋보기 불씨',
    description: '햇빛으로 도화선에 불을 붙이세요.',
    hint: '초점이 도화선에 오도록 돋보기를 위에 두세요.',
  },
  torchButton: {
    title: '손전등 버튼',
    description: '공이 손전등을 켭니다. 그 빛을 쓸모 있게 만드세요.',
    hint: '손전등 빛이 닿는 곳에 빛 센서를 두세요.',
  },
  solarRelay: {
    title: '햇빛 릴레이',
    description: '코르크 공을 선반에서 불어 떨어뜨리세요. 떨어지는 공이 레이저의 콘센트를 켭니다.',
    hint: '프리즘 빛줄기 하나에 태양광 패널을 놓고 모터에 선을 연결하세요.',
  },
} satisfies typeof en;
