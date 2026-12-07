import type { Arch } from '../types';
import design from './fragments/ko-design';
import features from './fragments/ko-features';

const arch: Arch = {
  summary:
    'Astro가 정적 페이지를 만들고 Preact 앱이 브라우저에서 방을 운영합니다. Cloudflare Worker 하나가 페이지를 내주고 방마다 전용 Durable Object를 붙입니다.',
  parts: [
    { name: 'Astro', role: '첫 페이지와 게임 페이지와 안내 페이지를 검색 엔진용 정적 HTML로 만듭니다.' },
    { name: 'Preact', role: '로비와 게임과 채팅이 있는 방 앱입니다.' },
    { name: 'Cloudflare Worker', role: '페이지를 내주고 방마다 WebSocket을 엽니다.' },
    { name: 'Durable Objects', role: '방 코드마다 객체 하나가 상태를 자기 SQLite에 두고 타이머를 돌립니다.' },
    { name: 'TypeScript 게임 규칙', role: '방과 게임 3개를 위한 단순한 클래스로 Cloudflare 없이 테스트합니다.' },
    { name: '공유 캔버스 모듈', role: '그림을 800×600 격자 위 동작 목록으로 보관합니다.' },
    { name: 'Capacitor', role: '같은 페이지를 AdMob 배너와 함께 Android와 iOS 앱에 담습니다.' },
  ],
  flow: [
    '방장이 방을 만들고 링크를 보냅니다.',
    '각 플레이어가 방의 Durable Object로 WebSocket을 엽니다.',
    '방이 게임 규칙을 실행하고 각 플레이어에게 상태를 보냅니다.',
    '그림은 작은 동작으로 80ms마다 전송됩니다.',
    '알람이 각 턴을 끝내고 빈 방은 30분 뒤에 지워집니다.',
  ],
  links: [
    { to: 'Cloudflare', text: 'Workers Free가 페이지와 방을 호스팅합니다.' },
    { to: 'Google AdSense', text: 'AdSense가 웹사이트에 배너를 보여 줍니다.' },
    { to: 'Google AdMob', text: 'AdMob이 Android와 iOS 앱에 배너를 보여 줍니다.' },
  ],
  design,
  features,
};

export default arch;
