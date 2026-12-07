import type { Arch } from '../types';
import design from './fragments/ko-design';
import advanced from './fragments/ko-features-advanced';
import core from './fragments/ko-features-core';

const arch: Arch = {
  summary:
    'Android, iPhone, 브라우저용 Expo 앱이 집의 NAS에서 WebDAV로 사진을 읽고 자체 SQLite 색인을 둡니다. NAS의 선택형 컨테이너가 사진 색인, 얼굴 묶기, 앨범 링크를 맡습니다.',
  parts: [
    { name: 'Expo와 React Native', role: 'Android 앱, iPhone 앱, 브라우저 버전이 함께 쓰는 하나의 코드.' },
    { name: 'expo-sqlite', role: '휴대폰의 색인으로 파일마다 날짜, 장소, 기기를 담습니다.' },
    { name: 'WebDAV', role: '목록, 헤더 읽기, 업로드, 이동에 쓰는 NAS와의 유일한 통로.' },
    {
      name: 'folder-rules 크레이트',
      role: '연도, 장소, 날짜 폴더를 정하는 Rust 규칙으로 데스크톱 정리 도구와 함께 씁니다.',
    },
    { name: 'places.db', role: '앱에 든 GeoNames와 OpenStreetMap 자료로 네트워크 없이 장소 이름을 붙입니다.' },
    { name: 'NAS의 Node 컨테이너', role: 'NAS의 빠른 색인기, 앨범 페이지, 브라우저 앱.' },
    { name: 'Rust 얼굴 엔진', role: 'NAS에서 tract로 YuNet과 SFace를 돌려 얼굴을 사람별로 묶습니다.' },
    { name: 'Konva 사진 편집기', role: 'Expo DOM 컴포넌트 안의 편집기 하나로 Shuttrix와 데스크톱이 함께 씁니다.' },
  ],
  flow: [
    '백그라운드 작업이 몇 시간마다 NAS 폴더 목록을 읽습니다.',
    '새 파일은 헤더만 읽어 날짜와 GPS를 얻습니다.',
    '오프라인 장소 데이터베이스가 장소를 정하고 SQLite가 행을 저장합니다.',
    '작업이 다음 7일 치 알림을 예약합니다.',
    '화면이 색인을 조회하고 NAS에서 원본 사진을 불러옵니다.',
  ],
  links: [
    { to: 'media-organizer', text: '데스크톱 정리 도구는 같은 Rust 폴더 규칙을 쓰고 같은 편집기를 보여 줍니다.' },
    { to: 'shuttrix', text: '이 카메라는 사진 편집기, 장소 찾기, 스팟 지도를 함께 씁니다.' },
    { to: 'keeppad', text: 'Keeppad가 Android 제공자를 거쳐 NAS에 있는 사람의 일기에 메모를 더합니다.' },
    { to: 'memories-demo-webdav', text: 'Google Play 심사는 이 샘플 NAS로 로그인합니다.' },
    { to: 'Tailscale', text: '두 번째 주소로 집 밖에서도 NAS에 닿습니다. Funnel이 앨범 링크를 내보냅니다.' },
  ],
  design,
  features: { ...core, ...advanced },
};

export default arch;
