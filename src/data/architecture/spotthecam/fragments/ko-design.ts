import type { Arch } from '../../types';

const design: Arch['design'] = {
  scale: [
    '설치 하나에 운전자 한 명입니다. 카메라 파일에는 약 13,700대가 한 줄에 하나씩 들어 있습니다.',
    '사이트는 정적 파일이라 서버가 필요한 것은 주행 공유뿐입니다. 작은 Worker 하나가 Cloudflare 무료 요금제 안에 머뭅니다.',
    '공유 주행은 1 MB와 10만 점까지이고, 한 주소에서 1분에 10건까지 공유할 수 있습니다.',
  ],
  data: [
    'data/cameras.json은 한 줄에 카메라 하나로 유형, 주, 위치, 도로, 교외, 출처, 제한 속도, 방향을 담습니다.',
    '주행은 앱의 비공개 저장소에 400일, 도로 제한 속도는 폰에 60일 남습니다.',
    '공유 주행은 Cloudflare KV에 10자 id로 저장되며, 간추린 경로 선과 시간 없는 합계만 담습니다.',
  ],
  interfaces: [
    'Worker는 POST /api/trips와 /api/trips/<id>의 GET, DELETE에만 답합니다. 나머지는 정적 파일입니다.',
    'Capacitor 플러그인이 웹 페이지를 Kotlin 주행 서비스와 그 Swift 포트에 연결합니다.',
    'Overpass 타일이 도로, 철도, 활주로를 줍니다. Photon, Valhalla, TomTom이 장소, 경로, 교통 요청에 답합니다.',
  ],
  reliability: [
    '서비스 워커는 먼저 네트워크를 시도하고 4초 뒤 사본으로 넘어가며, 지도 타일 최대 500장을 오프라인용으로 보관합니다.',
    'Worker의 저장소 오류는 CORS 헤더가 붙은 503으로 나가서, 앱이 신호 없음이 아니라 실패로 읽습니다.',
    '공개 경로 서버가 멈추면 음성이 알려 줍니다. TomTom 한도를 넘으면 경로는 교통 정보 없이 나옵니다.',
  ],
  security: [
    '공유에는 로그인이 필요 없습니다. KV는 삭제 키의 SHA-256 해시만 저장해서, 저장소를 읽어도 주행을 지울 수 없습니다.',
    'Worker는 엄격한 파서로 각 본문을 검사하고 nosniff와 default-src none 정책을 보냅니다.',
    '주행은 공유하기 전까지 폰에만 있습니다. 공유 주행에는 시간이 없고, 카메라 앞 속도는 동의 없이는 빠집니다.',
  ],
  performance: [
    'Kotlin 서비스가 폰에서 GPS를 캐시된 도로와 맞춰 보고, 네트워크 없이 카메라 약 20초 전에 알립니다.',
    '야간 빌드가 시간대별 제한을 앞으로 35일의 구간으로 바꿔서, 브라우저는 현재 구간만 고르면 됩니다.',
    'KV는 공유 주행을 읽는 사람 가까이에서 1분 캐시하고, 타일은 OpenFreeMap의 주간 폴더 이름 없이 저장합니다.',
  ],
  operations: [
    'CI 작업이 시드니 시간 새벽 3시에 카메라를 갱신하고, 차이를 작게 하려고 한 줄에 카메라 하나로 파일을 커밋합니다.',
    'main에 푸시할 때마다 사이트가 Cloudflare에 배포됩니다. 앱이 바뀌면 야간 작업이 Android 번들을 Google Play로 보냅니다.',
    'GitHub용 APK는 GitHub Releases에서 스스로 업데이트합니다. Google Play 빌드에는 그 코드가 없습니다.',
  ],
  tradeoffs: [
    'Expo 대신 Capacitor에 담은 정적 Next.js 사이트를 골라 지도와 사이트 페이지가 코드를 함께 쓰게 했고, 대신 주행용 Worker가 필요합니다.',
    'API 뒤의 데이터베이스 대신 하루 한 번 만드는 JSON 파일을 골라 오프라인과 무서버로 동작하게 했고, 대신 목록이 최대 하루 묵습니다.',
    'WebView의 JavaScript 대신 네이티브 Kotlin 주행 서비스를 골랐습니다. 화면이 꺼지면 Android가 WebView를 멈추기 때문입니다.',
    'Google Maps나 Mapbox 대신 OpenFreeMap 타일의 Leaflet을 골랐습니다. 키도 한도도 필요 없기 때문입니다.',
  ],
};

export default design;
