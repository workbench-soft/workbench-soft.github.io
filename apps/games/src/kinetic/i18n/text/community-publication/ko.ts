import type en from './en.ts';

export default {
  states: {
    pending: '검토자 검토 대기 중',
    approved: '승인됨, 커뮤니티에 표시',
    flagged: '추가 검토까지 숨김',
    rejected: '거절됨, 비공개',
    withdrawn: '철회됨, 비공개',
  },
  summary: '커뮤니티에 게시',
  intro: '선택한 변경 불가 리비전만 검토됩니다. 비공개 참조와 힌트는 비공개로 유지됩니다.',
  check: '커뮤니티 상태 확인',
  refresh: '커뮤니티 상태 새로 고침',
  status: '커뮤니티 상태: {state}',
  private: '비공개, 제출 안 함',
  expiry: '커뮤니티 검토 기록은 30일 후 만료됩니다. 그 뒤에 다시 제출하면 새 검토가 시작됩니다.',
  confirmLegend: '공개 제출 확인',
  approvalNote: '승인되면 이 도전 과제와 제목, 설명을 누구나 볼 수 있습니다.',
  consent: '공개 텍스트를 확인했으며 이 리비전을 제출합니다.',
  submit: '커뮤니티 검토에 제출',
  removeLegend: '커뮤니티에서 내리기',
  withdrawNote:
    '철회하면 이 게시물이 바로 숨겨집니다. 커뮤니티 사본과 검토 기록은 30일 후 삭제됩니다. 이미 내려받은 도전 과제는 되돌릴 수 없습니다.',
  confirmWithdraw: '이 게시물 철회를 확인합니다.',
  withdraw: '커뮤니티 게시 철회',
  checking: '커뮤니티 게시 상태를 확인하는 중…',
  updated: '게시 상태가 업데이트되었습니다.',
  disabled: '커뮤니티 게시가 켜져 있지 않습니다.',
  submitting: '리비전을 검토에 제출하는 중…',
  received: '제출이 접수되었습니다. 아래에서 현재 검토 상태를 확인하세요.',
  withdrawing: '커뮤니티 게시를 철회하는 중…',
  withdrawn: '커뮤니티 게시를 철회했습니다. 비공개 리비전은 그대로입니다.',
} satisfies typeof en;
