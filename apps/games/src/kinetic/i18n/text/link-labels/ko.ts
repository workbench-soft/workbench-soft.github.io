import type en from './en.ts';

export default {
  missing: '부품 없음',
  hoseOut: '{name}(으)로 가는 공기 출구 호스',
  hoseIn: '{name}에서 오는 공기 입구 호스',
  wireTo: '{name}(으)로 가는 전선',
  wireFrom: '{name}에서 오는 전선',
  hoistLeft: '{name}(으)로 가는 왼쪽 호이스트 포트',
  hoistRight: '{name}(으)로 가는 오른쪽 호이스트 포트',
  weld: '{name}에 고정 연결',
  rack: '{name}(으)로 가는 랙 구동',
  rope: '{name}(으)로 가는 로프({length} px)',
  gear: '{name}(으)로 가는 기어',
  belt: '{name}(으)로 가는 벨트',
  spring: '{name}(으)로 가는 스프링',
  choose: '삭제할 연결을 선택하세요.',
} satisfies typeof en;
