import type { Arch } from '../../types';

const features: Arch['features'] = {
  'Camera map':
    '밤마다 도는 빌드가 각 카메라의 시간대별 제한을 앞으로 35일의 시간 창으로 바꿉니다. 브라우저는 지금 이 1분의 창을 고릅니다.',
  'Search and filter':
    '페이지가 카메라 파일로 지역 색인을 만들고 브라우저 안에서 검색합니다. 서버는 관여하지 않습니다.',
  'Camera types':
    '각 카메라는 원본 목록의 유형을 지닙니다. 브라우저가 선택을 기억하고, Android 앱은 지도에 보이는 유형만 경고합니다.',
  'Follow me':
    '움직이는 동안 페이지가 GPS 진행 방향으로 지도를 돌립니다. MapLibre는 거리 타일을 자체 각도로 돌려서 글자가 똑바로 섭니다.',
  'Camera details':
    '팝업은 사이트와 함께 오는 카메라 파일을 읽습니다. 유형 목록의 각 출처에는 공식 페이지 링크가 있습니다.',
  'Offline map':
    'Service worker가 페이지, 카메라 파일, 지도 타일 최대 500장을 기기에 저장합니다. 웹 매니페스트 덕분에 브라우저가 앱으로 설치할 수 있습니다.',
  'Light and dark theme':
    '테마는 페이지가 그려지기 전에 적용됩니다. 벡터 타일 스타일이 코드에서 어두운 지도의 도로를 밝게 만듭니다.',
  Languages:
    'i18next가 지도와 앱 화면용 카탈로그 9개를 담습니다. Android 알림은 Android 문자열 파일에서 글을 가져옵니다.',
  'Site pages and ads':
    'Next.js가 빌드 때 주, 지역, 카메라 지점마다 정적 페이지를 씁니다. 웹사이트의 배너는 AdSense가 채웁니다.',
  'Speed badge':
    'Kotlin 코드가 GPS 위치를 OpenStreetMap 도로와 그 제한에 맞춥니다. Android의 활동 보고와 철로와 활주로 모양으로 자동차를 기차나 비행기와 구별합니다.',
  'Camera warnings':
    'Kotlin 서비스가 진행 방향 앞의 카메라를 살피고 약 20초 전에 말합니다. 카메라 근처의 도로 모양으로 어느 쪽에 있는지 압니다.',
  'Camera alerts stay ready':
    'Android의 활동 보고와 마지막 주차 지점을 두른 300m 경계가 주행 서비스를 시작합니다. 재부팅이나 업데이트 뒤에는 투명한 화면이 다시 시작합니다.',
  'Over the limit':
    '도로 제한은 Overpass를 거쳐 OpenStreetMap에서 오고 휴대폰에 60일 남습니다. 제한을 5초 넘으면 Kotlin 검사가 말합니다.',
  'School zones':
    'OpenStreetMap의 시간대별 제한이 구역의 시간을 줍니다. 앱 안의 NSW 공개 학기 목록이 등교일을 줍니다.',
  'Loud warnings':
    '소리마다 내장 스피커에서 알람으로 울리고, 앱은 말이 끝날 때까지 볼륨을 올립니다. 설정의 스위치로 출력을 휴대폰에 돌려줍니다.',
  'Quiet over music':
    '말하기 전에 다른 앱이 소리를 재생하는지 Android나 iOS에 묻습니다. Kotlin과 Swift의 같은 규칙이 모두, 실제 카메라만, 또는 아무것도 통과시키지 않을지 정합니다.',
  'Streets in the recorded voice':
    'PC가 edge-tts로 호주와 뉴질랜드의 이름 있는 도로를 모두 읽고 녹음을 Cloudflare R2에 올립니다. 휴대폰은 주변 거리의 녹음을 받아 캐시에 둡니다.',
  "Author's voice":
    'PC의 공개 음성 모델이 제작자 본인의 목소리로 경고 문구를 만들었습니다. 녹음은 앱 안에 들어 있고 Pro가 잠금을 풉니다.',
  'Trip log':
    'Kotlin 서비스가 운전과 걷기를 카메라마다의 속도와 함께 기록합니다. 주행은 앱의 비공개 저장소에 400일 남습니다.',
  'Trip line by limit':
    '기록된 점마다 속도와 그 도로의 OpenStreetMap 제한이 있습니다. 지도는 이 두 값으로 선의 구간마다 색을 칠합니다.',
  'Trip stats': '앱은 주행의 점으로 휴대폰에서 통계를 냅니다. 시속 20km 아래가 3분 이상 이어진 구간은 정체로 셉니다.',
  'Share a trip':
    '앱이 줄인 경로를 Cloudflare Worker에 보내고, Worker는 고유 id로 KV에 저장합니다. 공유 중지는 그곳에서 지웁니다.',
  Distance: '숫자는 주행 서비스가 휴대폰에 저장한 주행 합계를 읽습니다. 서버는 관여하지 않습니다.',
  'Turn by turn routes':
    'Valhalla가 경유지 두 곳마다 시간을 재고, 앱은 순서를 하나씩 시험합니다. TomTom이 정체를 피하는 길을 고르고, MapLibre 내비게이션 라이브러리가 차를 따라갑니다.',
  'Route options':
    '체크 항목은 도보나 유료 도로 회피를 경로 서비스에 넘깁니다. 즐겨찾기는 휴대폰에 남고, Hey Spot이 이름으로 찾습니다.',
  'Hey Spot':
    'sherpa-onnx가 휴대폰에서 네트워크 없이 호출어를 듣습니다. 나머지는 Android 음성 서비스가 듣고, Photon이 장소를 찾습니다.',
  'Hey Spot, what street am I on?':
    '앱이 차 아래 OpenStreetMap 도로의 이름과 제한을 읽습니다. 휴대폰의 음성 합성이 그것을 말합니다.',
  'Screen stays on':
    '앱의 Android 창이 화면을 켜 두라고 시스템에 요청합니다. 앱이 백그라운드로 가면 요청이 끝납니다.',
  'Self-update':
    'GitHub 빌드는 GitHub Releases에 새 APK를 묻고 Android 설치 프로그램에 넘깁니다. Google Play 빌드에는 업데이트 코드가 빠져 있습니다.',
  'SpotTheCam Pro':
    '페이지의 표 하나가 무료 한도를 정하고, 휴대폰의 카운터가 서버 없이 사용 횟수를 저장합니다. Kotlin 코드가 저절로 시작된 주행을 세므로 앱을 닫아도 한도가 적용됩니다. Pro는 Google Play Billing이 판매합니다.',
  'Same app on the iPhone':
    'Capacitor가 같은 사이트를 iOS용으로 감쌉니다. Kotlin 주행과 경로 코드를 Swift로 옮긴 코드가 네이티브 일을 하고, StoreKit 2가 Pro를 판매합니다.',
  'Recoverable map actions':
    '주소 결과는 현재 지도 위치에 연결됩니다. 즐겨찾기 작업은 실패 시 재시도할 데이터를 보존하며 지역 제안은 접근 가능한 선택 상태를 제공합니다.',
};

export default features;
