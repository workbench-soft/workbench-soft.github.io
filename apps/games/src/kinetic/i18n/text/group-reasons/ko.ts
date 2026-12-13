import type en from './en.ts';

export default {
  invalid: '이 작업에 쓸 올바르고 서로 다른 부품을 선택하세요.',
  locked: '선택한 부품이 고정됐거나 없거나 바뀌었어요. 선택을 확인하고 다시 시도하세요.',
  incompatible: '선택에 호환되지 않는 연결이 있어요.',
  duplicate: '선택에 중복된 연결이 있어요.',
  wires: '선택을 복제하면 신호선 한도를 넘어요.',
  hoses: '선택을 복제하면 공기 호스 한도를 넘어요.',
  springs: '선택을 복제하면 스프링 한도를 넘어요.',
  joints: '선택을 복제하면 고정 연결 한도를 넘어요.',
  drives: '선택을 복제하면 구동 연결 한도를 넘어요.',
  ropes: '선택을 복제하면 로프 한도를 넘어요.',
} satisfies typeof en;
