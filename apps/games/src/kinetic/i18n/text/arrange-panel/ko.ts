import type en from './en.ts';

export default {
  summary: '선택 항목 정렬',
  selected: '{n}개 선택됨. 연결은 원래 설정과 기본 길이를 유지해요.',
  align: '부품 정렬',
  alignNote: '두 개 이상의 부품을 선택 영역의 가장자리나 중심에 맞춰요.',
  spaced: '중심 간격 균등',
  horizontal: '가로',
  vertical: '세로',
  spacedNote: '부품을 세 개 이상 선택하세요. 처음과 마지막 중심은 고정돼요.',
  rotationNote: '회전은 선택 항목 전체를 함께 움직여요. 부품이 하나라도 작업 영역을 벗어나면 전체 동작이 거부돼요.',
  cancelled: '선택이 바뀌었어요. 보내지 않은 회전은 취소됐어요.',
  rotateLeft: '선택 항목을 시계 반대 방향으로 15도 회전',
  rotateRight: '선택 항목을 시계 방향으로 15도 회전',
  badAngle: '자릿수 구분 기호 없이 유한한 십진수 각도를 입력하세요.',
  limited: '각도를 {deg}°로 제한했어요. ',
  angle: '회전 각도(도)',
  rotate: '선택 항목 회전',
  rotateHelp:
    '선택 영역 중심을 기준으로 회전해요. R: 시계 방향 15°, Shift+R: 시계 반대 방향 15°. 소수 각도는 −360°…360°로 제한돼요. 캔버스의 둥근 핸들을 드래그하고, Shift를 누르면 15°씩 회전해요. Esc로 취소해요.',
} satisfies typeof en;
