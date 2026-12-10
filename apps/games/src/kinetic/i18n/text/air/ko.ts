import type en from './en.ts';

export default {
  bellows: '풀무',
  hotAirBalloon: '열기구',
  kettle: '주전자',
  detail: {
    bellows: '움직이는 물체가 위에 떨어지면 주둥이로 {seconds}초 동안 바람을 내뿜습니다.',
    hotAirBalloon: '아래의 불꽃이 안의 공기를 데웁니다. {seconds}초 뒤 다 데워지면 떠오르고, 그 뒤 천천히 식습니다.',
    kettle: '아래의 불꽃이 {seconds}초 만에 물을 끓입니다. 그 뒤 불이 타는 동안 주둥이에서 김이 뿜어 나옵니다.',
  },
  bellowsPuff: {
    title: '풀무 한 번',
    description: '촛불을 끄세요. 공은 저절로 떨어집니다.',
    hint: '공 아래에 풀무를 두고 주둥이를 촛불 쪽으로 돌리세요.',
  },
  warmLift: {
    title: '따뜻한 상승',
    description: '열기구를 표시된 구역까지 올리세요.',
    hint: '열기구 바로 아래에 초를 두고 데워지기를 기다리세요.',
  },
  steamRelay: {
    title: '증기 릴레이',
    description: '먼 촛불을 끄세요. 가까운 초는 이미 타고 있습니다.',
    hint: '주전자의 김이 공을 선반에서 밀어냅니다. 풀무로 받으세요.',
  },
} satisfies typeof en;
