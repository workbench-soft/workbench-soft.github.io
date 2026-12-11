import type en from './en.ts';

export default {
  bestResult: '최고 연습 결과',
  bestRun: '최고 연습 실행: {s}초. 부품이 적을수록 앞서고, 같으면 시간으로 정해요.',
  noParts: '플레이어가 놓은 부품을 쓰지 않았어요.',
  personal: '이 결과는 나만 볼 수 있어요. 방 검증은 서버가 해요.',
  saved: '체크포인트를 이 기기에 저장했어요.',
  saveFailed: '체크포인트를 저장하지 못했어요.',
  summary: '시도와 저장된 설계',
  attempts: {
    one: '기록된 시도 {n}회',
    few: '기록된 시도 {n}회',
    many: '기록된 시도 {n}회',
    other: '기록된 시도 {n}회',
  },
  hints: { one: '힌트 {n}개 사용', few: '힌트 {n}개 사용', many: '힌트 {n}개 사용', other: '힌트 {n}개 사용' },
  best: {
    one: '최고 성공 설계: 부품 {n}개 배치.',
    few: '최고 성공 설계: 부품 {n}개 배치.',
    many: '최고 성공 설계: 부품 {n}개 배치.',
    other: '최고 성공 설계: 부품 {n}개 배치.',
  },
  unavailable: '이 기기에서는 시도 기록을 쓸 수 없어요.',
  retry:
    '다시 시도해도 설계도는 그대로예요. 로컬 자동 저장은 확정된 편집을 보존하고, 이름 있는 백업은 체크포인트를 남겨요.',
  replay: '이 설계 다시 보기',
  save: '설계 체크포인트 저장',
  open: '저장한 체크포인트 열기',
} satisfies typeof en;
