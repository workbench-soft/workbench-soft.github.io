import type { Arch } from '../types';
import design from './fragments/ko-design';
import features from './fragments/ko-features';

const arch: Arch = {
  summary:
    'Farnear는 React 웹 앱 하나를 Android에서는 Kotlin으로, iPhone에서는 Capacitor로 감쌉니다. Cloudflare의 Rust Worker가 방의 봉인된 메시지를 전하고, 통화 자체는 기기끼리 바로 이어집니다.',
  parts: [
    { name: 'React와 Vite', role: '화면, 방 페이지, 9개 언어로 미리 렌더링한 홈페이지.' },
    { name: 'WebRTC', role: '소리, 영상, 보드 데이터 채널을 최대 4대의 기기 사이에서 바로 주고받습니다.' },
    {
      name: 'Rust Worker와 Durable Object',
      role: '방마다 객체 하나가 봉인된 메시지를 전하고 릴레이 설정을 나눠 줍니다.',
    },
    { name: 'TURN 릴레이', role: '두 네트워크 사이의 직접 경로가 막히면 암호화된 미디어를 나릅니다.' },
    { name: '보드 모듈', role: '순수 TypeScript가 선, 지운 선, 파일 전송을 React 밖에서 다룹니다.' },
    { name: 'Whisper와 MediaPipe', role: '음성의 글 변환과 영상 배경을 둘 다 기기에서 처리합니다.' },
    { name: 'Kotlin 래퍼', role: '실제 사이트를 감싼 Android 앱으로, AdMob, Play Billing, 전화 알림을 갖습니다.' },
    { name: 'Capacitor와 Swift', role: '같은 사이트를 감싼 iPhone 앱으로, StoreKit과 공유 시트를 갖습니다.' },
  ],
  flow: [
    '방 링크에 열쇠가 들어 있고, 페이지는 그 열쇠로 열립니다.',
    '페이지가 WebSocket으로 Worker의 방에 들어갑니다.',
    '기기들이 Worker를 거쳐 봉인된 연결 제안과 네트워크 경로를 주고받습니다.',
    'WebRTC가 기기를 바로, 또는 릴레이를 거쳐 잇습니다.',
    '영상, 소리, 보드의 선, 파일이 기기 사이를 오갑니다.',
  ],
  links: [
    { to: 'Cloudflare', text: 'Worker, Durable Object, TURN 릴레이 하나가 무료 요금제에서 돌아갑니다.' },
    { to: 'consdr', text: 'Android 래퍼는 Consdr의 AdMob과 Play Billing 코드를 Kotlin으로 옮긴 것입니다.' },
    { to: 'Google Play', text: 'Play Billing이 광고 제거와 Farnear Pro를 팔고, AdMob이 Android 광고를 보입니다.' },
    { to: 'app-updater', text: 'WBS Updater가 설치된 버전을 GitHub의 최신 릴리스와 비교합니다.' },
    { to: 'Hugging Face', text: '기록 담당 기기가 여기서 Whisper 가중치를 한 번 내려받습니다.' },
  ],
  design,
  features,
};

export default arch;
