import type en from './en.ts';

export default {
  noSignal: '디지털 신호 없음.',
  changed: '시뮬레이션이 바뀌었어요. 현재 실행을 다시 캡처하세요.',
  partGone: '이 부품은 더 이상 없어요. 다른 부품을 선택하세요.',
  interrupted: '연결이 끊겼어요. 다시 연결하면 검사를 이어가요.',
  off: '꺼짐. 켜면 기계를 바꾸지 않고 실제 물리를 검사할 수 있어요.',
  reconnect: '실시간 검사를 이어가려면 다시 연결하세요.',
  unsupported: '이 방에서는 실시간 검사를 쓸 수 없어요. 다시 연결해 지원 여부를 확인하세요.',
  select: '부품을 선택하면 움직임, 접촉, 신호를 검사할 수 있어요.',
  hidden: '이 페이지가 숨겨져 있는 동안 검사가 일시 정지돼요.',
  active: '실시간 검사 중이에요. 측정값은 초당 최대 4번 갱신돼요.',
  waiting: '선택한 부품의 현재 시뮬레이션 상태를 기다리는 중…',
  removed: '삭제된 부품',
} satisfies typeof en;
