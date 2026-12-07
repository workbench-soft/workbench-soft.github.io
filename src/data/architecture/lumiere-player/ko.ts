import type { Arch } from '../types';
import design from './fragments/ko-design';
import features from './fragments/ko-features';

const arch: Arch = {
  summary:
    'Android 휴대폰과 Google TV용 Kotlin 앱 하나가 휴대폰, USB 메모리, SMB 공유의 파일을 libVLC로 재생합니다. 라이브러리와 재생 위치는 기기의 SQLite에 남고, GitHub APK는 온라인 음악을 더합니다.',
  parts: [
    { name: 'Kotlin과 Android Views', role: '리모컨과 터치용 화면으로, 휴대폰과 TV가 같은 앱을 씁니다.' },
    { name: 'libVLC', role: '영상과 음악을 재생하고 태그를 읽으며 SMB 공유를 탐색합니다.' },
    { name: 'SQLite', role: '재생 위치, 음악과 책과 영상 라이브러리, 책마다의 위치를 담습니다.' },
    { name: 'Media3', role: '알림, 잠금 화면 조작, 블루투스 버튼을 갖춘 음악 세션입니다.' },
    { name: 'WorkManager', role: '음악, 책, 영상 폴더를 백그라운드에서 스캔합니다.' },
    { name: 'sherpa-onnx', role: '휴대폰에서 Hey Lumi를 알아듣는 키워드 감지기입니다.' },
    {
      name: 'Chaquopy와 yt-dlp',
      role: 'MusicBrainz 이름과 YouTube 소리를 쓰는 온라인 모듈로, GitHub APK에만 들어갑니다.',
    },
    { name: 'Google Play Billing과 AdMob', role: 'Pro와 광고 제거 구매, 휴대폰의 배너입니다.' },
  ],
  flow: [
    '사용자가 휴대폰 폴더, USB 메모리 또는 SMB 공유를 추가합니다.',
    '백그라운드 스캔이 이름과 태그를 기기의 SQLite에 씁니다.',
    '홈 화면이 파일, 노래, 책, 영상을 보여 줍니다.',
    '탭, 리모컨 버튼 또는 음성 명령으로 재생할 것을 고릅니다.',
    'libVLC가 재생하고 앱은 재생하면서 위치를 저장합니다.',
  ],
  links: [
    { to: 'guitar-upscale', text: '탭 찾기는 Android 링크로 재생 중인 노래를 Guitar Upscale에서 엽니다.' },
    { to: 'spotthecam', text: 'Hey Lumi는 Hey Spot과 마이크를 나눠 써서 두 문구가 함께 작동합니다.' },
    { to: 'keeppad', text: 'Hey Lumi는 Hey Keep과 같은 키워드 모델을 쓰고 마이크도 나눠 씁니다.' },
    { to: 'GitHub', text: 'APK와 업데이트는 GitHub 릴리스에서 옵니다.' },
    { to: 'Google Play', text: 'Play 빌드, 그 업데이트, Pro와 광고 제거 구매입니다.' },
  ],
  design,
  features,
};

export default arch;
