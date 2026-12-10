import type en from './en.ts';

export default {
  length: '길이(px)',
  mirrored: '좌우 반전',
  resized: '길이 {length} px. 놓으면 적용됩니다.',
  applied: '길이를 {length} px로 설정했습니다.',
  cancelled: '길이 변경을 취소했습니다.',
  notSent: '길이를 보내지 못했습니다. 다시 연결한 뒤 시도하세요.',
} satisfies typeof en;
