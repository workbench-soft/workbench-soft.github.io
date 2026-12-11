import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  reconnect: '저장된 편집 기록을 쓰려면 다시 연결하세요.',
  membership: '편집 기록을 쓰려면 방 멤버여야 해요.',
  viewer: '보기 전용 멤버는 편집을 실행 취소하거나 다시 실행할 수 없어요.',
  runBlocked: '시뮬레이션 동작이 저장될 때까지 기다린 뒤 편집 기록을 쓰세요.',
  reset: '실행 취소나 다시 실행 전에 시뮬레이션을 초기화하세요.',
  unsupported: '이 방에서는 실행 취소와 다시 실행을 쓸 수 없어요. 다시 연결해 지원 여부를 확인하세요.',
  storageError: '로컬 편집 저장소를 쓸 수 없어요. 새로고침한 뒤 기록을 쓰세요.',
  storageLoading: '기록을 쓰기 전에 로컬 편집 저장소를 여는 중이에요.',
  pending: '대기 중인 편집이 확인될 때까지 기다린 뒤 기록을 쓰세요.',
  waiting: '저장된 편집 기록을 기다리는 중이에요.',
  undo: '실행 취소',
  redo: '다시 실행',
  nothingUndo: '저장된 기록에 실행 취소할 항목이 없어요.',
  nothingRedo: '저장된 기록에 다시 실행할 항목이 없어요.',
  limitsUndo: '현재 장면 한도 안에서는 이 변경을 실행 취소할 수 없어요.',
  limitsRedo: '현재 장면 한도 안에서는 이 변경을 다시 실행할 수 없어요.',
  changedUndo: '이 부품이나 연결이 바뀌어 실행 취소할 수 없어요.',
  changedRedo: '이 부품이나 연결이 바뀌어 다시 실행할 수 없어요.',
  undoSteps: forms('실행 취소 {n}단계', '실행 취소 {n}단계'),
  redoSteps: forms('다시 실행 {n}단계', '다시 실행 {n}단계'),
  title: '내 편집 기록',
  changed: '저장된 기록이 바뀌었어요. 최근 동작을 확인한 뒤 다시 시도하세요.',
} satisfies typeof en;
