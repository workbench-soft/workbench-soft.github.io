import type { Arch } from '../types';
import design from './fragments/ko-design';
import features from './fragments/ko-features';

const arch: Arch = {
  summary:
    'Next.js 앱이 브라우저와 Cloudflare Workers에서 돌아갑니다. Capacitor가 같은 빌드를 Android 앱과 iPhone 앱에 담고, 사운드 엔진은 기기에서 돌아갑니다.',
  parts: [
    { name: 'Next.js와 React', role: '각 기능을 담은 한 페이지로, 서버가 한 번 렌더링한 뒤 브라우저에서 실행됩니다.' },
    { name: '사운드 엔진', role: 'React 밖에서 도는 플레이어와 녹음기로, RxJS 이벤트 버스로 이어집니다.' },
    { name: 'Web Workers', role: '박자 시계와 운지 탐색과 코드 인식을 메인 스레드 밖에서 처리합니다.' },
    { name: 'smplr와 Web Audio', role: '리버브와 딜레이 버스를 갖춘 General MIDI 샘플 악기입니다.' },
    { name: 'Redux Toolkit', role: '설정과 화면 상태를 브라우저에 저장합니다.' },
    { name: 'Konva', role: '지판과 피아노 롤과 탭 악보를 그리는 캔버스입니다.' },
    { name: 'Capacitor', role: '정적 빌드를 네이티브 플러그인과 함께 Android 앱과 iPhone 앱에 담습니다.' },
    {
      name: 'Cloudflare Workers와 KV',
      role: 'OpenNext로 서버 빌드를 호스팅하고 곡 사이트를 중계하며 기본 곡을 보관합니다.',
    },
  ],
  flow: [
    '탭이나 코드나 불러온 곡이 이벤트 버스에 음을 올립니다.',
    'Web Worker의 시계가 재생과 스트럼과 루퍼를 박자에 맞춥니다.',
    'smplr 라이브러리가 각 음을 리버브와 딜레이에 통과시켜 냅니다.',
    '녹음기가 피아노 롤과 MIDI를 위해 각 음을 tick 단위로 기록합니다.',
    '외부 사이트의 곡과 가사는 Cloudflare의 Worker를 거쳐 들어옵니다.',
  ],
  links: [
    { to: 'lumiere-player', text: 'Lumiere Player는 재생 중인 곡을 링크로 Guitar Upscale에서 엽니다.' },
    { to: 'keeppad', text: 'Hey Guitar 호출어는 KeepPad와 같은 sherpa-onnx 키워드 모델을 씁니다.' },
    { to: 'Songsterr', text: 'Songsterr 탭은 Worker 중계를 거쳐 Guitar Pro 파일이 됩니다.' },
    { to: 'Google Play', text: 'Google Play가 Pro와 Remove ads를 팔고 AdMob이 광고를 보여 줍니다.' },
    { to: 'Cloudflare', text: 'Cloudflare Workers가 사이트를 호스팅하고 KV가 기본 곡을 보관합니다.' },
  ],
  design,
  features,
};

export default arch;
