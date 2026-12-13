import type { ProgressBackupText } from '../../../progress-backup-copy.ts';

export default {
  checking: '저장된 진행 상황을 확인하는 중…',
  failed: '진행 상황 작업에 실패했습니다.',
  roomRemains: '{message} 방의 진행 상황은 그대로 쓸 수 있습니다.',
  interrupted: '중단된 가져오기를 다시 시도할 수 있습니다. 확인하면 병합을 마칩니다.',
  ready: '진행 상황 백업이 준비됐습니다.',
  recoveryUnavailable: '저장된 진행 상황을 복구할 수 없습니다. 기기 저장소를 확인한 뒤 다시 시도하세요.',
  importUnfinished: '진행 상황 가져오기가 끝나지 않았습니다. 저장소 오류를 해결한 뒤 다시 시도하세요: {error}',
  storageUnavailable: '저장소를 쓸 수 없음',
  someRemain: '로컬 진행 상황이 일부 남아 있을 수 있습니다. {error}',
  retryStorage: '기기 저장소를 확인한 뒤 다시 시도하세요.',
  noLocks:
    '이 브라우저는 탭 사이에서 진행 상황 삭제를 맞출 수 없습니다. 브라우저를 업데이트하고 다시 시도하세요. 브라우저 설정에서 사이트 데이터를 지우기 전에 진행 상황과 프로젝트를 내보내세요.',
  invalidBackup: '지원하지 않거나 잘못된 진행 상황 백업',
  invalidCompletions: '백업의 완료 기록이 잘못되었습니다',
  invalidMissionVersion: '백업의 미션 버전이 잘못되었습니다',
  duplicateResult: '캠페인 결과가 중복되었습니다',
  tooLarge: '진행 상황 백업이 5 MB를 넘습니다',
  pendingImport: '다른 파일을 가져오기 전에 대기 중인 진행 상황 가져오기를 마치세요.',
  invalidMission: '완료한 미션이 잘못되었습니다',
  invalidVersions: '완료 버전이 잘못되었습니다',
  invalidVersion: '완료 버전이 잘못되었습니다',
  duplicateVersion: '완료 버전이 중복되었습니다',
  mismatchedMission: '완료한 미션이 일치하지 않습니다',
  invalidLegacy: '이전 캠페인 기록이 잘못되었습니다',
} satisfies ProgressBackupText;
