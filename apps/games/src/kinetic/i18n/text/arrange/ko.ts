import type { ArrangeText } from '../../../arrange-copy.ts';

export default {
  changed: '선택이나 작업실이 바뀌었어요. 확인한 뒤 다시 정렬하세요.',
  sent: '선택한 부품의 정렬을 보냈어요.',
  notSent: '정렬을 보내지 못했어요. 선택을 확인하고 다시 시도하세요.',
  moveCancelled: '선택을 정렬하기 전에 이동을 취소했어요.',
  reconnect: '부품을 정렬하려면 다시 연결하세요.',
  waitRun: '시뮬레이션 동작이 저장될 때까지 기다린 뒤 부품을 정렬하세요.',
  resetRun: '시뮬레이션을 초기화한 뒤 부품을 정렬하세요.',
  viewOnly: '보기 전용 멤버는 부품을 정렬할 수 없어요.',
  select: '정렬할 편집 가능한 부품을 선택하세요.',
  unsupported: '이 방에서는 정렬 도구를 쓸 수 없어요. 다시 연결해 지원 여부를 확인하세요.',
  unavailable: '이 선택은 정렬할 수 없어요.',
  waitEdit: '편집이 저장될 때까지 기다린 뒤 부품을 정렬하세요.',
  left: '왼쪽 가장자리',
  center: '가로 중앙',
  right: '오른쪽 가장자리',
  top: '위쪽 가장자리',
  middle: '세로 중앙',
  bottom: '아래쪽 가장자리',
} satisfies ArrangeText;
