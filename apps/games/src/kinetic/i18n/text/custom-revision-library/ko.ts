import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  summary: '검증된 내 비공개 미션',
  intro: '검증한 리비전을 이름으로 찾으세요. 플레이어 링크를 만들기 전까지 비공개로 유지됩니다.',
  refresh: '비공개 미션 라이브러리 새로고침',
  load: '저장된 리비전 불러오기',
  select: '저장된 리비전 선택',
  selected: '선택한 비공개 리비전',
  budget: '플레이어 부품 예산: {n}',
  download: '플레이어 도전 과제 내려받기',
  loading: '저장된 리비전 불러오는 중…',
  opening: '선택한 미션 불러오는 중…',
  loaded: forms('검증된 리비전 {n}개를 불러왔습니다.', '검증된 리비전 {n}개를 불러왔습니다.'),
  none: '검증된 비공개 미션이 아직 없습니다.',
  downloaded: '비공개 참고 해답 없이 플레이어 도전 과제를 내려받았습니다.',
} satisfies typeof en;
