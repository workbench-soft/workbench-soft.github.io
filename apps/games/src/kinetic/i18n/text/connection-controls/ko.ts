import type en from './en.ts';

export default {
  connectTo: '{port}에 연결',
  disconnectAll: '선택한 부품의 연결 모두 끊기',
  wires: '전선',
  output: '선택한 출력',
  drives: '구동',
  ropes: '로프',
  hoses: '공기 호스',
  welds: '고정 연결',
  overlap: {
    one: '겹친 부품 {n}개를 강조했어요. 실행 전에 의도하지 않은 충돌이 없는지 확인하세요.',
    few: '겹친 부품 {n}개를 강조했어요. 실행 전에 의도하지 않은 충돌이 없는지 확인하세요.',
    many: '겹친 부품 {n}개를 강조했어요. 실행 전에 의도하지 않은 충돌이 없는지 확인하세요.',
    other: '겹친 부품 {n}개를 강조했어요. 실행 전에 의도하지 않은 충돌이 없는지 확인하세요.',
  },
  hoist: '호이스트는 왼쪽과 오른쪽 포트 아래 연결 길이에 서로 다른 짐 두 개가 필요해요.',
  rope: '로프가 잘못됐거나 최대 길이를 넘어 늘어났어요. 양 끝을 더 가깝게 옮기세요.',
  transmission: '일부 기어나 풀리가 범위를 벗어났어요. 실행 전에 간격을 조정하세요.',
  picker: '선택한 부품의 연결',
  choose: '연결 선택',
  remove: '선택한 연결 삭제',
} satisfies typeof en;
