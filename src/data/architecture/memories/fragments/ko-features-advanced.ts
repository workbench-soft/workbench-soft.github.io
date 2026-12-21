import type { Arch } from '../../types';

const advanced: Arch['features'] = {
  'Memories Pro':
    'expo-iap가 Google Play와 App Store에서 판매합니다. 잠긴 기능을 열기 전에 모듈 하나가 구매를 확인합니다. 휴대폰의 카운터가 그 달의 무료 검색 5회를 저장하고, 인물 목록은 사진이 가장 많은 3명을 무료로 표시합니다.',
  'Desktop sorter':
    'Rust 백엔드를 갖춘 Tauri 앱이 컴퓨터의 폴더를 정리합니다. 휴대폰과 같은 폴더 규칙 크레이트를 씁니다.',
  Archive: '월 목록은 트리거가 유지하는 날짜별 사진 수를 읽습니다. 누르면 그 달의 파일을 촬영 시각으로 조회합니다.',
  'Trip list and places map':
    '여행 목록은 날짜별 집계에서 해외여행과 국내 자동차 여행을 모읍니다. WebView의 Leaflet이 작은 칸별 사진 수로 지도를 그립니다. 해외여행은 날짜가 겹쳐도 국가별로 별도의 카드에 표시됩니다.',
  People:
    'NAS의 Rust 엔진이 YuNet과 SFace로 얼굴을 묶습니다. 휴대폰이 결과를 받아 이름과 합치기를 NAS에 다시 씁니다. NAS는 동영상의 일부 프레임을 분석하고 얼굴 그룹과의 유사도 점수를 게시합니다. 앱은 여러 수정을 한 번의 WebDAV 쓰기로 저장합니다. 신뢰도 상한을 조절하고 길게 눌러 범위를 선택하며, 스크롤 막대로 긴 목록의 원하는 위치로 이동할 수 있습니다. 얼굴 테두리 안쪽에 여백을 둡니다. 썸네일에는 저장된 이름을 작은 글씨로 표시합니다. 공통 설정으로 테두리를 표시하거나 숨길 수 있습니다. 테두리를 누르고 확인하면 잘못된 연결을 해제할 수 있습니다.',
  'Journal about a person':
    '사람마다 NAS에 JSON 파일이 있고, If-Match로 써서 두 앱이 기록을 추가할 수 있습니다. 고른 사진과 동영상은 그 옆에 올라가고, 그날의 사진은 얼굴 그룹에서 고릅니다. Cloudflare Worker가 Google 문서의 기록을 다듬고 앱의 수정을 되돌려 보냅니다.',
  'Search by what a photo shows':
    'NAS의 얼굴 엔진이 사진마다 CLIP도 돌려 362개 라벨 중 맞는 것을 남깁니다. 휴대폰이 이를 받아 얼굴, 장소와 함께 찾습니다.',
  'Event folders in any file browser':
    'NAS의 Node 컨테이너가 매일 밤 폴더 이름의 태그를 읽고 그 폴더로 가는 심볼릭 링크를 만듭니다. Samba가 링크를 따라가므로 SMB 클라이언트에는 일반 폴더로 보입니다.',
  'Indexing progress page':
    '얼굴 엔진과 색인기가 NAS에 상태 파일을 씁니다. Node 서버가 이를 서버 전송 이벤트로 갱신되는 페이지로 만듭니다.',
  'Albums about a person':
    '앨범 파일에 그 사람, 생일, 메모가 담깁니다. NAS의 앨범 서버가 사진을 나이별 한 해씩 나눕니다.',
  'Turn a photo':
    '얼굴 엔진이 사진을 90도, 180도, 270도로 돌려 봅니다. 휴대폰이 EXIF 방향을 정하고 확인 뒤 NAS의 파일을 바꿉니다.',
  'Edit a photo':
    'Konva가 Expo DOM 컴포넌트 안에서 편집기를 돌립니다. 사본 저장은 JPEG를 휴대폰과 NAS에 쓰고 저장은 바이트를 비교한 뒤 파일을 바꿉니다.',
  'Draw a new picture':
    '같은 Konva 편집기가 빈 종이로 열립니다. 저장하면 업로드 규칙대로 휴대폰과 NAS에 그림을 씁니다.',
  'Photos on the phone':
    'Kotlin으로 만든 로컬 Expo 모듈이 한 번의 허락으로 카메라 폴더를 읽습니다. 그 파일은 NAS 파일과 같은 색인에 들어갑니다.',
  Settings: '작은 값은 expo-sqlite의 키값 저장소에 있고 시작할 때 읽습니다. NAS 비밀번호는 보안 저장소에 있습니다.',
  'Duplicates on the NAS':
    '색인은 NAS 파일을 촬영 시각과 크기로 묶습니다. 선택 사항인 NAS 색인기는 SHA-256으로 내용을 확인합니다. 색인기를 사용할 수 없으면 WebDAV로 파일의 바이트를 비교합니다.',
  Updates:
    '공유 업데이트 패키지가 최신 GitHub 릴리스를 읽고 Android 설치 관리자를 엽니다. Google Play 빌드는 이를 빈 대체 모듈로 바꿉니다.',
  'Light, blur and fonts':
    'Konva 필터가 색 슬라이더를 적용하고 이어서 타원이나 띠 둘레를 흐립니다. 캡션마다 자기 글꼴 계열을 지킵니다.',
  'On the iPhone':
    'iOS용 파일이 Android 모듈을 사진 보관함, URLSession, App Store 버전으로 바꿉니다. 폴더 규칙은 Swift를 거쳐 Rust XCFramework로 돕니다.',
  'Keep selected phone copies during cleanup':
    '검증된 경로의 선택 상태는 NAS 미리보기와 분리됩니다. 확인하면 선택한 경로만 기존 최종 확인 및 안전 삭제 절차에 전달합니다.',
  'Recover public album media':
    '브라우저는 현재 미디어 요청을 추적하고 닫을 때 초점을 복원합니다. 이전 응답은 무시하며 재시도와 다운로드는 명시적 동작으로 유지합니다.',
};

export default advanced;
