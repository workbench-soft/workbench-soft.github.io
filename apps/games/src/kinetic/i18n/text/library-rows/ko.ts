import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  families: {
    balls: '공',
    planks: '판과 레일',
    blocks: '블록과 추',
    motors: '모터와 구동',
    linkages: '기계 연결',
    electricity: '전기',
    air: '공기와 자석',
    targets: '목표와 용기',
    toys: '장난감',
  },
  notInMission: '이 미션에서 쓸 수 없어요',
  left: forms('{n}개 남음', '{n}개 남음'),
  sceneLimit: '장면 한도에 도달했어요',
  dragCancelled: '작업실이나 미리보기가 바뀌어 배치 드래그를 취소했어요.',
} satisfies typeof en;
