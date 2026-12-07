import type { Arch } from '../../types';

const design: Arch['design'] = {
  scale: [
    '방 하나에 최대 12명이 들어가고, 단서 대결은 최소 4명이 필요합니다.',
    'Workers Free는 하루 요청 10만 건이고, 그림 그리기로 치면 하루 약 40시간입니다.',
    '메시지는 256 KB, 그림 하나는 3000개 동작까지입니다.',
  ],
  data: [
    '각 방은 자체 SQLite 저장소를 가진 Durable Object이고, 키는 meta, canvas, chain:N 세 종류입니다.',
    'meta는 바뀔 때마다 플레이어, 점수, 설정, 단계, 채팅, 게임 상태를 저장합니다. canvas는 2초에 한 번까지만 저장합니다.',
    '그림은 800 곱하기 600 격자 위의 동작 목록입니다. 브라우저는 wg-로 시작하는 키에 토큰과 설정을 둡니다.',
  ],
  interfaces: [
    '플레이어마다 /games/ws/CODE로 WebSocket 하나를 엽니다. Worker는 idFromName으로 코드를 방 객체에 연결합니다.',
    '첫 메시지 hello에는 프로토콜 버전, 토큰, 이름, 색이 담기고, 그 뒤에 state, chat, draw 메시지가 이어집니다.',
    'Android와 iOS 앱도 게임 Worker에 같은 소켓을 엽니다. Origin 검사가 사이트와 앱을 들여보냅니다.',
  ],
  reliability: [
    'Hibernation API로 놀고 있는 방은 메모리를 떠나고, 소켓 메시지나 알람이 저장소에서 깨웁니다.',
    '알람이 모든 마감을 돌리고, 방이 빈 지 30분 뒤에 정리합니다.',
    'PROTOCOL 번호 덕분에 Worker는 옛 앱에 그 앱의 형식으로 답합니다. 연결이 끊긴 플레이어 자리는 방이 24자리로 찰 때까지 남습니다.',
  ],
  security: [
    '계정이 없습니다. 브라우저가 무작위 토큰을 갖고, 방은 그 해시를 플레이어 id로 저장합니다.',
    '방 객체가 낱말을 고르고 추측마다 판정하므로, 정답은 서버에 남습니다.',
    '다른 사이트의 소켓은 거절합니다. 이름은 20자, 채팅 한 줄은 100자까지입니다.',
  ],
  performance: [
    '그림은 픽셀이 아니라 작은 동작 목록을 80 ms마다 보냅니다.',
    'Hibernation을 쓰면 WebSocket 메시지 20개가 요청 1건으로 셉니다.',
    '정적 페이지는 비용이 들지 않습니다. run_worker_first가 방 링크와 소켓만 Worker 코드로 보내기 때문입니다.',
  ],
  operations: [
    'Worker 하나를 wrangler로 배포하며, 정적 dist/ 폴더와 방 객체가 들어 있습니다. Games 워크플로는 main에 푸시할 때마다 배포합니다.',
    'mise run check는 각 게임의 규칙에 oxlint, 타입 검사, Vitest를 돌립니다.',
    'Worker 관측은 켜져 있습니다. Android 앱은 Google Play 비공개 테스트로 나갑니다.',
  ],
  tradeoffs: [
    'Supabase Realtime, PartyKit, VPS 대신 hibernation을 쓰는 Durable Objects를 골라 서버 없이 무료 한도 안에 두었습니다. 방 코드는 Cloudflare용으로 쓰였습니다.',
    'Preact 싱글 페이지 앱 대신 Preact 아일랜드를 얹은 Astro 정적 페이지로 두어, 검색 엔진이 완전한 HTML을 받습니다.',
    '픽셀 대신 고정 격자 위의 그리기 동작으로 두어 메시지가 작고 실행 취소가 한 단계입니다.',
    'Trusted Web Activity나 React Native 대신 Capacitor를 골라 같은 페이지가 네이티브 AdMob 배너와 함께 앱에서 돕니다.',
  ],
};

export default design;
