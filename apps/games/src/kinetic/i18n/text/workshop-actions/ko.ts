import type { WorkshopActionsText } from '../../../workshop-actions-copy.ts';

export default {
  poseRange: '위치나 회전이 지원 범위를 벗어났어요.',
  poseLimit: '부품을 그 방향으로 더 움직일 수 없어요.',
  newMissionLocal: '이 로컬 프로젝트에서 새 미션을 시작할까요? 현재 설계가 바뀌어요. 이전 버전은 복구할 수 있어요.',
  newMissionShared: '새 미션을 시작할까요? 모두의 공유 설계도가 바뀌어요.',
  pressChanged: '실행 또는 제어 상태가 바뀌었어요. 최신 상태를 확인하세요.',
  pressSent: '누름을 서버로 보냈어요.',
  pressNotSent: '누름을 보내지 못했어요.',
  builder: '빌더 {id}',
  emptyFavorites: '아직 즐겨찾기가 없어요. ‘모든 부품’을 고르고 별표로 즐겨찾기에 추가하세요.',
  emptyRecent: '아직 최근 부품이 없어요. ‘모든 부품’을 고르고 부품을 선택하세요.',
  emptyMatch: '맞는 부품이 없어요. 필터를 바꿔 보세요.',
  pasteTooLarge: '선택 텍스트가 너무 커요. UTF-8 텍스트 128 KiB 이내로 줄이세요.',
  pasteUnreadable: '붙여넣은 내용은 지원되는 Kinetic 선택이 아니에요.',
  pasteChanged: '선택 텍스트가 바뀌었어요. 붙여넣기 전에 확인하세요.',
  pasteReading: '클립보드에서 선택을 읽는 중…',
  pasteCancelled: '선택, 작업실 또는 화면이 바뀌어 붙여넣기를 취소했어요. 다시 시도하세요.',
  pasteUnavailable: '클립보드에 접근할 수 없어요. 아래에 선택 텍스트를 붙여넣은 뒤 ‘텍스트 붙여넣기’를 고르세요.',
} satisfies WorkshopActionsText;
