import type { Arch } from '../../types';

const core: Arch['features'] = {
  'Daily reminder':
    'expo-notifications가 다음 7일 치 일회성 알림을 들고 있고 백그라운드 작업이 색인으로 예약합니다. 그날 해외여행이 있었다면 그해가 뽑힙니다.',
  Memories:
    '날짜별 사진 수 표를 조회해 이 날짜에 사진이 있는 해를 찾습니다. 트리거가 이 표를 유지해서 파일 행은 읽지 않습니다.',
  Trips:
    '앱이 날짜별 집계에서 해외에 있던 연속된 날을 잘라 냅니다. 여행 링크는 첫날부터 마지막 날까지의 사진을 엽니다. 설정의 집 메뉴에서 이전 거주지와 거주 기간을 추가하세요. Memories는 그 기간의 여행을 당시 거주지를 기준으로 분류합니다. 앱은 오프라인 장소 데이터베이스를 검색하고 사진이 찍힌 날의 거주지를 적용합니다. 같은 NAS 갤러리의 휴대전화는 WebDAV로 설정을 공유합니다.',
  Photos:
    'FlashList가 화면의 타일과 한 화면 앞의 타일을 그립니다. 타일마다 휴대폰에 캐시한 작은 EXIF 썸네일을 보여 줍니다.',
  'Filter by place':
    '장소 검색은 날짜별 집계에서 나라와 장소를 읽습니다. 고른 장소는 갤러리 조회마다 조건으로 붙습니다.',
  'Camera and drone shots':
    '동기화 때 EXIF 모델이나 파일 이름으로 휴대폰, 카메라, 드론을 가립니다. 색인이 파일마다 이를 적어 둡니다.',
  'Tile size': '핀치 처리기가 한 줄의 타일을 1개에서 6개로 정합니다. 저장된 값 하나가 각 격자를 움직입니다.',
  'Send many photos at once':
    '앱이 고른 파일을 3개씩 캐시에 복사합니다. 작은 네이티브 모듈이 시스템 공유 시트로 한 번에 넘깁니다.',
  'Share an album by link':
    '앱이 WebDAV로 NAS에 앨범 파일을 씁니다. NAS의 Node 서버가 Tailscale Funnel로 이를 보여 주며 미리보기는 sharp가 만듭니다.',
  'Memories in the browser':
    'NAS의 Node 서버가 웹 버전을 내보내고 같은 주소로 WebDAV를 넘깁니다. Tailscale Serve가 tailnet 안에만 열어 둡니다.',
  Organize:
    '카드마다 카메라 정리, 업로드, 공간 비우기 중 한 작업을 돌립니다. 파일을 옮기기 전에 Rust 폴더 규칙이 폴더와 이름을 정합니다. Android에서는 공통 쓰기 대기열이 정리와 전송이 같은 파일을 동시에 변경하지 않도록 합니다. 카드는 단계 진행률 또는 불확정 표시를 보여 주며 결과를 유지합니다. 중지하면 진행 중인 읽기를 바로 끊고, 이미 NAS로 보낸 변경은 백그라운드에서 끝납니다. NAS가 응답하지 않으면 작업은 그 파일에서 일시 정지됩니다.',
  'Synced photos stay for a chosen time':
    '색인은 각 업로드가 끝난 시각을 기록합니다. 선택한 기간이 지나면 백그라운드 작업이 NAS 사본을 다시 확인한 뒤에만 휴대폰 파일을 삭제합니다.',
  'Import from Google Photos':
    'Google 포토 Picker API는 사용자가 고른 항목만 보여 줍니다. 앱이 이를 카메라 폴더로 받고 업로드가 이어받습니다.',
  'Sort picked photos on the NAS':
    'Rust 폴더 규칙이 파일마다 새 폴더와 이름을 정합니다. WebDAV MOVE로 옮기면 휴대폰 색인도 곧바로 따라갑니다. 검토 화면에서는 이전 경로를 빨간색, 새 경로를 초록색으로 표시합니다. 정리하는 동안 Organize 제목에 원본 폴더를 표시합니다. 월별로 정리하면 2025/5와 2025/05 같은 폴더가 2025/05로 합쳐집니다. 이전에 내보낸 여행 사진을 정리하면 도시와 컬렉션이 하나의 여행 폴더로 모입니다. 번호가 붙은 앨범 사본은 하나로 합쳐집니다.',
  Viewer: 'expo-image가 캐시한 썸네일 위에 원본 사진을 띄웁니다. expo-video가 범위 요청으로 NAS의 동영상을 재생합니다.',
  'Connect to the NAS':
    'mDNS 검색이 Wi-Fi의 기기를 나열하고 탐색이 WebDAV 포트를 찾습니다. 로그인은 휴대폰의 보안 저장소에 남습니다.',
  'Photos away from home':
    '시작할 때와 네트워크가 바뀔 때마다 집 주소를 시험합니다. 응답이 없으면 앱이 Tailscale 주소로 바꿉니다.',
  'Sync progress':
    '배너가 휴대폰의 실시간 동기화 상태를 읽습니다. NAS 부분은 색인기가 1분마다 쓰는 상태 파일에서 옵니다.',
  'Mobile data':
    '모바일 데이터에서는 NAS 작업마다 확인 하나가 앞에 섭니다. 저장한 답에 따라 작업이 돌거나 Wi-Fi를 기다립니다.',
  'Index from the NAS':
    'NAS의 Node 컨테이너가 자기 디스크에서 헤더를 읽고 사진 옆에 색인 파일을 씁니다. 휴대폰이 이를 받아 없는 행을 더합니다.',
  'Move the index to a new phone':
    'SQLite가 색인의 NAS 부분을 파일 하나로 복사해 공유 시트에 넘깁니다. 새 휴대폰은 그 파일을 붙이고 행을 복사해 옵니다.',
  Language:
    'i18next가 9개 카탈로그를 들고 expo-localization이 휴대폰 언어를 읽습니다. 설정에서 고른 언어가 먼저이며 알림을 다시 예약합니다.',
  Theme: '팔레트 하나에 밝은 색과 어두운 색 묶음이 있습니다. 화면은 휴대폰이나 저장한 선택을 따르는 훅으로 읽습니다.',
  'Ads and remove ads':
    '동의 후 Google Mobile Ads가 AdMob 배너와 전면 광고를 보여 줍니다. expo-iap가 Google Play에서 광고 제거를 판매합니다.',
};

export default core;
