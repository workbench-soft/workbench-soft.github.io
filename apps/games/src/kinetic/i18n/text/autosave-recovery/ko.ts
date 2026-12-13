import type en from './en.ts';

export default {
  summary: '자동 로컬 복구',
  intro: '이 기기에 있는 공개 작업실의 최근 확인된 설계예요. 온라인 방을 덮어쓰지 않아요.',
  revision: '리비전 {rev}',
  parts: { one: '부품 {n}개', few: '부품 {n}개', many: '부품 {n}개', other: '부품 {n}개' },
  failed: '복구하지 못했어요.',
  export: '자동 저장 내보내기',
  keep: '이름 있는 백업으로 보관',
  kept: '이름 있는 백업을 저장했어요.',
  confirmFork: '이 설계를 새 비공개 작업실에서 복구할까요?',
  created: '작업실을 만들었어요.',
  fork: '새 작업실에서 복구',
} satisfies typeof en;
