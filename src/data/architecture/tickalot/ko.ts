import type { Arch } from '../types';
import design from './fragments/ko-design';
import features from './fragments/ko-features';

const arch: Arch = {
  summary:
    'Expo 앱 하나가 Android와 웹에서 돌며 목록마다 기기의 SQLite에 저장합니다. 공유한 목록은 Firestore에도 가고, 앱 자체 서버는 없습니다.',
  parts: [
    {
      name: 'Expo and React Native',
      role: 'Android 앱과 웹사이트를 한 코드에서 만들고, 사이트는 Firebase Hosting이 제공합니다.',
    },
    { name: 'SQLite', role: 'expo-sqlite로 목록과 항목을 기기에 저장하고, 브라우저에서는 wasm으로 돕니다.' },
    { name: 'Firestore', role: '공유 목록, 매장 통로, 매장 동선을 익명 로그인 뒤에 저장합니다.' },
    {
      name: '문장 파서와 이모지 사전',
      role: '휴대폰의 규칙이 문장을 항목으로 나누고 이모지와 코너를 고릅니다.',
    },
    { name: 'OpenStreetMap', role: '매장 검색과, 휴대폰이 지금 있는 매장.' },
    { name: 'Wikipedia and Wikidata', role: '도시와 명소이며, Tripforge Worker가 답하면 그쪽으로 읽습니다.' },
    { name: 'Coles and Woolworths', role: '각 매장 사이트 검색에서 읽은 단위 가격.' },
    { name: 'Google Play', role: 'AdMob 광고와 expo-iap를 통한 광고 제거, Pro 구매.' },
  ],
  flow: [
    '사용자가 항목을 입력하거나 말하면 파서가 나눕니다.',
    '휴대폰이 각 항목을 바로 SQLite에 저장합니다.',
    '공유를 누르면 목록이 Firestore로 가고 링크가 열립니다.',
    '다른 휴대폰이 링크를 열고 Firestore의 목록을 따라갑니다.',
    '한쪽의 체크가 1, 2초 안에 다른 쪽에 보입니다.',
  ],
  links: [
    {
      to: 'tripforge',
      text: 'Tripforge의 여행 링크가 명소 목록과 짐 목록을 만듭니다. 명소 목록에서 항공편을 계획하러 돌아갈 수 있습니다.',
    },
    { to: 'guitar-upscale', text: '배울 곡 목록의 곡은 Guitar Upscale에서 열어 함께 연주합니다.' },
    { to: 'Firebase', text: 'Firestore가 공유 목록을 동기화하고 Hosting이 사이트를 제공합니다.' },
    { to: 'OpenStreetMap', text: 'Nominatim이 이름으로 매장을 찾고 Overpass가 근처 매장을 찾습니다.' },
    { to: 'Google Play', text: 'AdMob이 광고를 보여 주고 Play Billing이 광고 제거와 Pro를 팝니다.' },
  ],
  design,
  features,
};

export default arch;
