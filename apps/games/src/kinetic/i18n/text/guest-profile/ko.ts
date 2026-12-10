import type en from './en.ts';

export default {
  requestFailed: '프로필 요청에 실패했어요({status}).',
  progressUnavailable: '프로필 진행 상황을 불러올 수 없어요.',
  invalidProfile: '프로필 응답이 올바르지 않아요.',
  enterCode: '전송 코드를 끝까지 입력하세요.',
  invalidIdentity: '프로필 식별자가 올바르지 않아요.',
  invalidDeletion: '프로필 삭제 확인 응답이 올바르지 않아요.',
  invalidTransfer: '전송 응답이 올바르지 않아요.',
  linkChanged: '작업실 연결이나 프로필 세션이 바뀌었어요. 새로고침한 뒤 다시 시도하세요.',
  unlinkUnavailable: '지금은 작업실 연결을 해제할 수 없어요({status}).',
  invalidUnlink: '작업실 연결 해제 응답이 올바르지 않아요.',
  invalidLink: '작업실 연결 응답이 올바르지 않아요.',
  linkLimit: '작업실 또는 프로필 연결 한도에 도달했어요. 기존 연결은 계속 쓸 수 있어요.',
  alreadyLinked: '작업실이 이미 연결됐거나 프로필 세션이 바뀌었어요. 새로고침한 뒤 다시 시도하세요.',
  linkUnavailable: '지금은 작업실을 연결할 수 없어요({status}).',
} satisfies typeof en;
