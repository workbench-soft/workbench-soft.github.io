import type { WorkbenchNoticeText } from '../../../workbench-notice-copy.ts';

export default {
  connecting: '방에 연결하는 중입니다. 연결된 뒤 다시 시도하세요.',
  helpFailed: '도움말을 불러오지 못했습니다. 연결을 확인하고 도움말을 다시 여세요.',
  moveBeforeMode: '시뮬레이션 모드를 바꾸기 전에 이동을 취소했습니다.',
  moveResized: '작업대 크기가 바뀌어 이동을 취소했습니다.',
  offline: '오프라인',
  fixLinks: '연결을 고치세요',
  phases: { edit: '편집', running: '실행 중', paused: '일시 정지', victory: '성공', timeout: '시간 초과' },
  run: '기계 실행',
  resume: '계속',
  runAgain: '다시 실행',
  checkingProfile: '프로필을 확인하는 중…',
  profileUnavailable: '프로필을 쓸 수 없습니다. 다시 시도하세요.',
  invalidShare: '올바른 미션 링크나 접근 코드를 입력하세요.',
} satisfies WorkbenchNoticeText;
