import type en from './en.ts';

export default {
  nail: '못',
  plank: '판자',
  looseWheel: '자유 바퀴',
  detail: {
    nail: '고정되지 않은 부품 위에 놓으세요. 부품이 못을 중심으로 자유롭게 돕니다. 못 하나가 부품 하나를 잡습니다.',
    plank: '고정되지 않은 판자입니다. 끝 손잡이를 끌어 길이를 바꿉니다. 밧줄은 가까운 끝에 묶입니다.',
    looseWheel: '모터가 없는 바퀴입니다. 못에 걸면 중심을 축으로 돕니다.',
  },
  plankLesson: {
    title: '못에 걸기',
    description: '판자 위의 공을 바구니로 떨어뜨리세요.',
    hint: '판자 왼쪽 끝 근처에 못을 놓으세요. 긴 쪽이 말뚝까지 내려가고 공이 굴러갑니다.',
  },
  wheelLesson: {
    title: '자유 회전',
    description: '바퀴에 못을 박아 떨어지는 공이 상자로 튀게 하세요.',
    hint: '자유 바퀴의 중심에 못을 놓으세요. 떨어지지 않고 돕니다.',
  },
  combined: {
    title: '흔들다리',
    description: '판자를 받쳐 공이 바구니로 굴러가게 하세요.',
    hint: '판자 왼쪽 끝에 못을 박고 오른쪽 끝에 밧줄 고정점을 묶으세요.',
  },
} satisfies typeof en;
