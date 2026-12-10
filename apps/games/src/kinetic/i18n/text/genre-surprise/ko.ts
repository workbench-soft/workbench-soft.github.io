import type en from './en.ts';

export default {
  scissors: '가위',
  needle: '바늘',
  jackBox: '깜짝 상자',
  delayBox: '지연 상자',
  windupToy: '태엽 장난감',
  kettle: '주전자',
  detail: {
    scissors:
      '한 번만 자릅니다. HIGH를 받거나 움직이는 부품이 손잡이를 누를 때입니다. 날에 걸린 밧줄을 자르고 풍선을 터뜨립니다. 벨트는 너무 질겨서 못 자릅니다.',
    needle: '고정된 바늘입니다. 닿은 풍선은 터집니다.',
    jackBox:
      '벨트로 돌리세요. 반 바퀴가 지나면 스프링이 튀어나와 앞에 있는 것을 날립니다. 깨지는 물건은 부서집니다. 뒤집으면 왼쪽을 향합니다.',
    delayBox: '벨트로 돌리세요. 3바퀴가 지나면 뚜껑이 열려 위에 있는 것을 던져 올립니다.',
    windupToy: '5초 동안 달린 뒤 멈춥니다. 뒤집으면 왼쪽으로 갑니다.',
    kettle: '불 위에 두세요. 2초 뒤 김을 내며 울리고 HIGH를 보냅니다.',
  },
  scissorsLesson: {
    title: '싹둑',
    description: '밧줄에 매단 공을 흔들어 바구니에 떨어뜨리세요.',
    hint: '공을 고정점에 묶으세요. 가위를 밧줄 위에 두고 센서를 가위에 연결하세요.',
  },
  needleLesson: {
    title: '펑, 풍선',
    description: '풍선이 날아가기 전에 터뜨리세요.',
    hint: '바늘을 풍선 위에 두세요.',
  },
  jackLesson: {
    title: '깜짝이야!',
    description: '꽃병을 깨세요.',
    hint: '깜짝 상자를 꽃병 왼쪽에 두고 벨트로 모터 풀리에 연결하세요.',
  },
  delayLesson: {
    title: '세 바퀴',
    description: '공을 벽 너머 바구니로 던지세요.',
    hint: '지연 상자를 공 아래에 두고 벨트로 모터 풀리에 연결하세요.',
  },
  windupLesson: {
    title: '태엽을 감아요',
    description: '공을 선반에서 밀어 바구니에 넣으세요.',
    hint: '태엽 장난감을 선반 위, 공 왼쪽에 두세요.',
  },
  combined: {
    title: '티타임',
    description: '꽃병을 깨세요. 촛불이 주전자를 데웁니다.',
    hint: '주전자를 스위치 풀리에 연결하고, 풀리를 벨트로 꽃병 왼쪽의 깜짝 상자에 연결하세요.',
  },
} satisfies typeof en;
