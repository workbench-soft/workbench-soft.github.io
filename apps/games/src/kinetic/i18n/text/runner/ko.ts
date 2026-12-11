import type en from './en.ts';

export default {
  runnerWheel: '다람쥐 쳇바퀴',
  bumpRunner: '밀면 도는 생쥐 모터',
  drumTreadmill: '달리기 드럼',
  windmill: '풍차',
  handCrank: '손 크랭크',
  beltGenerator: '벨트 발전기',
  beltFan: '벨트 구동 선풍기',
  detail: {
    runnerWheel: '다람쥐 티나가 쉬지 않고 달려 벨트를 돌립니다. 12 N m를 넘으면 벨트가 미끄러집니다.',
    bumpRunner: '밀면 생쥐가 깨어납니다. 4초 동안 벨트를 돌리고 다음에 밀 때까지 쉽니다.',
    drumTreadmill: '위에서 달리는 장난감이나 동물이 마찰로 드럼을 돌립니다. 드럼의 벨트가 다음 풀리를 돌립니다.',
    windmill: '돌아가는 선풍기나 풀무의 바람이 날개를 돌립니다. 벨트가 회전을 넘겨줍니다.',
    handCrank: '크랭크 레버를 젖히면 벨트를 돌립니다. 되돌리면 멈춥니다. 레버는 HIGH도 보냅니다.',
    beltGenerator: '벨트가 1.2 rad/s보다 빠르게 돌리는 동안 HIGH를 보냅니다. 코일이 축을 조금 제동합니다.',
    beltFan: '화살표 방향으로 바람을 보냅니다. 벨트가 빨리 돌릴수록 바람이 세지고, 3 rad/s에서 최대입니다.',
  },
  wheel: {
    title: '다람쥐의 힘',
    description: '코르크 공을 선반에서 구석으로 불어 보내세요. 티나는 이미 쳇바퀴에서 달리고 있습니다.',
    hint: '벨트 선풍기를 쳇바퀴와 공 사이에 화살표가 오른쪽을 향하게 두고 벨트로 쳇바퀴와 연결하세요.',
  },
  wind: {
    title: '바람 릴레이',
    description: '송풍기가 코르크 공에서 너무 멉니다. 벨트로 바람을 전달하세요.',
    hint: '풍차를 송풍기 바람 속에 두고 공 옆의 선풍기와 벨트로 연결하세요.',
  },
  bump: {
    title: '생쥐 경보',
    description: '떨어지는 공이 코르크 공을 구석으로 옮기는 컨베이어를 켜야 합니다.',
    hint: '생쥐 모터를 떨어지는 공 아래에 두고 벨트로 발전기와, 발전기는 전선으로 컨베이어와 연결하세요.',
  },
  drum: {
    title: '드럼 위의 장난감',
    description: '장난감 자동차는 제자리에서만 달립니다. 그 달리기를 코르크 공을 미는 바람으로 바꾸세요.',
    hint: '달리기 드럼을 자동차 아래에 두고 공 옆의 선풍기와 벨트로 연결하세요.',
  },
  crank: {
    title: '크랭크를 돌려요',
    description: '손으로 코르크 공을 구석으로 불어 보내세요.',
    hint: '손 크랭크를 놓고 벨트로 선풍기와 연결한 뒤 레버를 켜세요.',
  },
} satisfies typeof en;
