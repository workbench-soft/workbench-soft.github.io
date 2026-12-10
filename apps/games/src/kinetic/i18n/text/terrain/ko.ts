import type en from './en.ts';

export default {
  wall: '벽 안입니다. 부품을 빈 곳으로 옮기세요.',
  noBuild: '설치 금지 구역입니다. 빗금 친 곳에는 부품을 둘 수 없습니다.',
  buildOnly: '표시된 구역 안에만 부품을 둘 수 있습니다.',
  socketOnly: '이 미션에서는 부품을 홈에만 넣을 수 있습니다.',
  socketKind: '이 홈에 넣을 수 있는 부품: {kinds}.',
  socketTaken: '이 홈에는 이미 부품이 있습니다. 먼저 빼세요.',
  adjustRange: '이 부품은 표시된 범위 안에서만 돌리거나 밀 수 있습니다.',
  unused: {
    one: '실행하기 전에 모든 부품을 쓰세요: {n}개 남았습니다.',
    few: '실행하기 전에 모든 부품을 쓰세요: {n}개 남았습니다.',
    many: '실행하기 전에 모든 부품을 쓰세요: {n}개 남았습니다.',
    other: '실행하기 전에 모든 부품을 쓰세요: {n}개 남았습니다.',
  },
  socketEmpty: '실행하기 전에 표시된 홈에 부품을 넣으세요.',
  hazard: '공이 위험 구역에 닿았습니다. 경로를 바꿔 다시 실행하세요.',
  gateOrder: '공이 {gate}번 문을 너무 일찍 지났습니다. 문을 순서대로 지나세요.',
  rejected: '서버가 이 동작을 거부했습니다: {reason}',
} satisfies typeof en;
