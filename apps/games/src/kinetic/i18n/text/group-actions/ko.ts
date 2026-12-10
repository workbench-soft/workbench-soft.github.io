import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  notReadyLocal: '로컬 프로젝트가 준비되지 않았어요. 다시 연 뒤 이 선택을 편집하세요.',
  reconnect: '이 선택을 복제하거나 삭제하려면 다시 연결하세요.',
  reset: '선택을 복제하거나 삭제하기 전에 시뮬레이션을 초기화하세요.',
  localSaving: '로컬 프로젝트 저장이 끝날 때까지 기다린 뒤 이 선택을 편집하세요.',
  localRecover: '이 로컬 프로젝트를 복구하거나 다시 연 뒤 이 선택을 편집하세요.',
  membership: '그룹 작업을 하려면 방 멤버여야 해요.',
  viewer: '보기 전용 멤버는 선택을 복제하거나 삭제할 수 없어요.',
  unsupported: '이 방에서는 그룹 작업을 쓸 수 없어요. 다시 연결해 지원 여부를 확인하세요.',
  storageError: '로컬 편집 저장소를 쓸 수 없어요. 새로고침한 뒤 이 선택을 편집하세요.',
  storageLoading: '이 선택을 편집하기 전에 로컬 편집 저장소를 여는 중이에요.',
  pending: '대기 중인 편집이 확인될 때까지 기다린 뒤 이 선택을 편집하세요.',
  selectTwo: '편집할 수 있는 기존 부품을 두 개 이상 선택하세요. 미션에 고정된 부품은 바꿀 수 없어요.',
  duplicateHint: '선택한 모든 부품과 내부 연결을 복제해요.',
  deleteHint: '선택한 모든 부품과 그 연결을 모두 삭제해요.',
  duplicatingLocal: '선택을 복제하는 중이에요. 로컬 프로젝트가 저장되면 복사본이 선택돼요.',
  deletingLocal: '선택을 삭제하는 중이에요. 로컬 프로젝트 저장을 기다리고 있어요.',
  duplicatingRoom: '선택을 복제하는 중이에요. 방이 변경을 확인하면 복사본이 선택돼요.',
  deletingRoom: '선택을 삭제하는 중이에요. 방이 변경을 확인하길 기다리고 있어요.',
  duplicated: forms(
    '부품 {n}개를 복제했어요. 방이 변경을 확인했어요.',
    '부품 {n}개를 복제했어요. 방이 변경을 확인했어요.',
  ),
  moveCancelled: '선택한 부품이나 시뮬레이션이 바뀌어 그룹 이동을 취소했어요.',
  moveUnavailable: '그룹을 옮기려면 연결된 편집 가능한 방이 필요해요. 편집하려면 시뮬레이션을 초기화하세요.',
} satisfies typeof en;
