import type { CampaignNotebookText } from '../../../campaign-notebook-copy.ts';

export default {
  loading: '이 기기의 진행 상황을 불러오는 중…',
  partial: '저장된 진행 상황 일부를 쓸 수 없어요. 캠페인을 다시 열어 재시도하세요.',
  stored: '진행 상황은 이 기기에 저장돼요. 함께한 승리는 서버가 기록해요.',
  hintUnavailable: '조립 힌트를 쓸 수 없어요.',
  hintInvalid: '조립 힌트 응답이 올바르지 않아요.',
  hintNotSaved: '힌트를 표시했어요. 이 기기에 힌트 기록을 저장하지 못했어요.',
  hintFailed: '조립 힌트를 불러오지 못했어요. 다시 시도하세요.',
  invalidIdentity: '미션 식별 정보가 올바르지 않아요',
  invalidRecord: '캠페인 노트 기록이 올바르지 않아요',
  mismatchedBest: '캠페인 최고 기록이 일치하지 않아요',
  mismatchedVersions: '캠페인 버전이 일치하지 않아요',
  invalidResult: '캠페인 결과가 올바르지 않아요',
  invalidInventory: '캠페인 결과의 부품 구성이 올바르지 않아요',
  inventoryCount: '캠페인 결과의 부품 구성이 부품 수와 맞지 않아요',
  invalidRun: '기록된 실행이 올바르지 않아요',
  invalidHintStage: '힌트 단계가 올바르지 않아요',
} satisfies CampaignNotebookText;
