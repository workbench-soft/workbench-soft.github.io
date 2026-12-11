import type { PartTerms } from '../../../part-terms-copy.ts';

export default {
  parameters: {
    delayTicks: '지연 (60틱 = 1초)',
    switchOn: '스위치 초기 상태',
    driveSpeed: '구동 속도 (rad/s)',
    driveTorque: '최대 토크 (N m)',
    springFrequency: '용수철 진동수 (Hz)',
    springDamping: '용수철 감쇠비',
    slideTravel: '최대 이동 거리 (px)',
    slideSpeed: '이동 속도 (px/s)',
    slideForce: '최대 힘 (N)',
    winchSpeed: '케이블 속도 (px/s)',
    winchForce: '최대 당기는 힘 (N)',
    winchMinimum: '최소 케이블 목표 길이 (px)',
    clutchTorque: '벨트당 최대 클러치 토크 (N m)',
  },
  materials: {
    Brass: '황동',
    Wood: '나무',
    Glass: '유리',
    Steel: '강철',
    Rubber: '고무',
    Cork: '코르크',
    Iron: '쇠',
    Brick: '벽돌',
    Foam: '폼',
    Ice: '얼음',
    Felt: '펠트',
  },
} satisfies PartTerms;
