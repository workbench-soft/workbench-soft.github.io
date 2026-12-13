import type en from './en.ts';

export default {
  offlineUnsupported: '이 브라우저에서는 오프라인으로 다시 열 수 없어요. 백업을 두려면 프로젝트를 내보내세요.',
  offlinePreparing: '오프라인 프로젝트용 파일을 준비하는 중…',
  offlineNotReady: '오프라인 파일이 아직 준비되지 않았어요. 이 페이지를 열어 두거나 온라인에서 다시 시도하세요.',
  offlinePending: '오프라인 업데이트가 대기 중이에요. Kinetic 탭을 닫고 온라인에서 다시 열어 마무리하세요.',
  offlineReady: '로컬 프로젝트를 오프라인으로 다시 열고 실행할 수 있어요.',
  offlineIncomplete: '오프라인 파일이 불완전해요. 온라인에서 다시 열어 준비하세요.',
  offlineFailed: '오프라인 파일을 저장하지 못했어요. 로컬 프로젝트 내보내기는 계속 쓸 수 있어요.',
  rejected: '편집이 거부됐어요. 원래 변경은 로컬에 남아 있어요.',
  storageReload: '로컬 편집 저장소를 쓸 수 없어요. 새로고침해 대기 중인 편집을 복구한 뒤 다시 편집하세요.',
  resetFirst: '설계도를 바꾸기 전에 시뮬레이션을 초기화하세요.',
  waitRun: '작업실을 바꾸기 전에 저장 중인 시뮬레이션 동작이 끝날 때까지 기다리세요.',
  otherTab: '다른 탭에 대기 중인 편집이 있어요. 동기화된 뒤 다시 시도하세요.',
  storageError: '로컬 편집 저장소를 쓸 수 없어요. 새로고침한 뒤 편집하세요.',
  protocol: '방 편집 프로토콜을 쓸 수 없어요. 다시 연결한 뒤 편집하세요.',
  waiting: '로컬 명령 저장소나 이전 편집을 기다리는 중이에요. 다시 시도하세요.',
  notQueued: '편집을 대기열에 넣지 못했어요. 변경을 확인하고 다시 시도하세요.',
} satisfies typeof en;
