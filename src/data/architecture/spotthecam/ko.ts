import type { Arch } from '../types';
import design from './fragments/ko-design';
import features from './fragments/ko-features';

const arch: Arch = {
  summary:
    'Cloudflare에 올린 정적 Next.js 사이트가 카메라 지도를 보여 주고, Capacitor가 같은 파일을 Android와 iPhone 앱으로 감쌉니다. 주행 기능은 Kotlin과 Swift 네이티브 코드가 맡고, 작은 Worker 하나가 공유된 주행을 저장합니다.',
  parts: [
    {
      name: '카메라 데이터 빌드',
      role: 'CI의 TypeScript 스크립트가 매일 밤 각 주와 뉴질랜드의 카메라 목록을 JSON 파일 하나로 합칩니다.',
    },
    { name: 'OpenStreetMap', role: '각 카메라의 위치, 도로 제한 속도, 스쿨존의 시간대별 제한입니다.' },
    { name: 'Next.js', role: '지도, 사이트 페이지, 카메라 지점별 페이지를 담은 정적 내보내기입니다.' },
    {
      name: 'Leaflet과 MapLibre',
      role: 'Leaflet이 카메라와 주행을 그리고, 그 아래에 MapLibre가 OpenFreeMap 타일을 그립니다.',
    },
    { name: 'Cloudflare Worker와 KV', role: '사이트를 제공하고 사람들이 공유한 주행을 저장합니다.' },
    {
      name: 'Capacitor와 Kotlin',
      role: 'Android 껍데기로, 속도, 경고, 주행, 경로, Hey Spot을 위한 네이티브 서비스를 담습니다.',
    },
    { name: 'Photon, Valhalla, TomTom', role: '장소 검색, 회전 안내가 있는 경로, 그날의 교통 상황입니다.' },
    { name: 'Swift와 StoreKit 2', role: '주행과 경로 코드의 iPhone 이식판과 App Store 구매입니다.' },
  ],
  flow: [
    '매일 밤 CI 작업이 각 주와 뉴질랜드의 카메라 목록을 가져옵니다.',
    'OpenStreetMap이 각 카메라의 위치와 도로 제한 속도를 더합니다.',
    'Next.js가 사이트를 만들고, Cloudflare가 카메라 파일과 함께 제공합니다.',
    '브라우저가 지금 이 1분의 제한을 골라 지도를 그립니다.',
    '휴대폰에서는 네이티브 서비스가 같은 파일을 읽고 앞의 카메라를 경고합니다.',
    '주행은 본인이 공유하기 전까지 휴대폰에 남습니다.',
  ],
  links: [
    {
      to: 'keeppad',
      text: 'Hey Spot은 keepPad와 같은 호출어 모델을 씁니다. 앱 하나가 두 문구를 위해 마이크를 잡습니다.',
    },
    { to: 'lumiere-player', text: 'Hey Lumi는 같은 호출어 라이브러리로 Hey Spot과 마이크를 나눠 씁니다.' },
    {
      to: 'Google Maps',
      text: '시작을 누르면 가장 좋은 순서의 경유지로 Google Maps가 열리고, 앱은 계속 경고합니다.',
    },
    {
      to: 'Google Play',
      text: 'Play Billing이 광고 제거와 SpotTheCam Pro를 판매합니다. AdMob이 앱에 배너를 띄웁니다.',
    },
    { to: 'GitHub Releases', text: '릴리스마다 APK가 그곳에 올라가고, GitHub 빌드는 거기서 스스로 업데이트합니다.' },
  ],
  design,
  features,
};

export default arch;
