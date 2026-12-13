import type { PartTexts } from '../../../part-text-copy.ts';

export default {
  switchedBelt: ['스위치 컨베이어', '신호가 오면 움직이기 시작합니다.'],
  switchedHamster: ['신호 햄스터 쳇바퀴', '입력이 HIGH인 동안 햄스터가 달리고, LOW가 되면 바로 멈춥니다.'],
  switchedWheel: ['스위치 모터 바퀴', '신호가 오면 돌기 시작합니다.'],
  andGate: ['AND 게이트', '서로 다른 두 입력에서 신호를 받아야 작동합니다.'],
  orGate: ['OR 게이트', '최대 두 입력 중 하나라도 신호를 보내면 작동합니다.'],
  xorGate: ['XOR 게이트', '입력 두 개를 연결해야 합니다. 정확히 하나만 HIGH일 때 작동합니다.'],
  nandGate: ['NAND 게이트', '입력 두 개를 연결해야 합니다. 둘 다 HIGH일 때만 빼고 작동합니다.'],
  norGate: ['NOR 게이트', '입력 두 개를 연결해야 합니다. 둘 다 LOW일 때만 작동합니다.'],
  notGate: ['NOT 게이트', '연결된 입력을 반전합니다. 입력이 켜질 때까지 켜져 있다가 그 뒤 꺼집니다.'],
  gearTorqueLight: ['경량 모터 기어', '목표 3 rad/s, 토크 상한 8 N m의 동력 축입니다.'],
  gearTorqueHeavy: ['고토크 모터 기어', '목표 3 rad/s, 토크 상한 240 N m의 동력 축입니다.'],
  pulleyTorqueLight: ['경량 모터 풀리', '목표 3 rad/s, 토크 상한 8 N m의 동력 축입니다.'],
  pulleyTorqueHeavy: ['고토크 모터 풀리', '목표 3 rad/s, 토크 상한 240 N m의 동력 축입니다.'],
  lightFrictionClutch: [
    '경량 마찰 클러치',
    'HIGH이면 클러치 축에서 벨트당 최대 4 N m로 맞물립니다. 이를 넘는 힘은 미끄러집니다. LOW이거나 입력이 없으면 벨트가 풀려 짐이 관성으로 자유롭게 움직입니다.',
  ],
  heavyFrictionClutch: [
    '중량 마찰 클러치',
    'HIGH이면 클러치 축에서 벨트당 최대 24 N m로 맞물립니다. 이를 넘는 힘은 미끄러집니다. LOW이거나 입력이 없으면 벨트가 풀려 짐이 관성으로 자유롭게 움직입니다.',
  ],
} satisfies PartTexts;
