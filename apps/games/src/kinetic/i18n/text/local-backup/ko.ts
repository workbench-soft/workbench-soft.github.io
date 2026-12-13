import type { LocalBackupText } from '../../../local-backup-copy.ts';

export default {
  invalidAutosave: '자동 저장이 올바르지 않아요',
  invalidAutosaveRoom: '자동 저장 방이 올바르지 않아요',
  loading: '로컬 복구를 불러오는 중…',
  saved: '로컬 복구 사본을 저장했어요.',
  none: '아직 로컬 복구 사본이 없어요.',
  failed: '로컬 자동 저장에 실패했어요. 온라인 방에는 영향이 없어요.',
  invalidDesign: '설계가 올바르지 않아 로컬 복구를 업데이트하지 않았어요.',
  autosaveName: '작업실 자동 저장 {room}',
  tooLarge: '설계도 파일이 너무 커요',
  invalidId: '백업 ID가 올바르지 않아요',
  limit: '백업 한도에 도달했어요. 먼저 오래된 백업을 내보내고 삭제하세요.',
  notReady: '작업실이 준비되지 않았어요',
  checkpointEditor: '체크포인트를 저장하려면 편집자로 연결하세요.',
  checkpointName: '체크포인트 · {title}',
  freeWorkshop: '자유 작업실',
} satisfies LocalBackupText;
