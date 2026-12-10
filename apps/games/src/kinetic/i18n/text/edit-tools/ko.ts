import type { EditToolsText } from './en.ts';

export default {
  rotateLeft: '왼쪽으로 15° 회전',
  rotateRight: '오른쪽으로 15° 회전',
  gridSnap: '격자 맞춤',
  off: '끄기',
  gearSnap: '기어/랙 맞춤',
  gearTitle: '가까운 기어와 랙 간격이 격자보다 우선해요.',
  gearHelp: '가까운 기어나 랙을 정렬해요. 연결은 따로 하세요.',
  selected: {
    one: '부품 {n}개 선택됨',
    few: '부품 {n}개 선택됨',
    many: '부품 {n}개 선택됨',
    other: '부품 {n}개 선택됨',
  },
  primaryNamed: '기준: {name}',
  primary: '기준',
  selectAll: '편집 가능한 부품 모두 선택',
  clearSelection: '선택 해제',
  selectMultiple: '여러 부품 선택',
  partsInSelection: '선택한 부품',
  groupHelp:
    '선택한 부품을 함께 이동, 복사, 복제, 삭제할 수 있어요. 회전, 설정 변경, 연결 편집은 부품 하나만 선택해서 하세요. 아래 속성은 기준 부품을 보여 줘요.',
} satisfies EditToolsText;
