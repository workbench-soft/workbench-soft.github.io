import playback from './playback.json';
import type { Arch } from '../../types';

const features: Arch['features'] = {
  'Direct folder browsing and playback':
    'USB 폴더는 Android 파일 시스템으로 열고 SMB 공유는 libVLC가 탐색합니다. 저장된 NAS 목록은 기기에 남고 Android 백업에서 빠집니다. 트리 업데이트는 펼친 폴더 ID와 포커스를 Android 환경설정 또는 webOS 및 데스크톱 로컬 저장소에 별도 스냅샷으로 보관합니다. 해당 분기만 복원하고 재생으로 인한 오래된 펼치기 요청은 무시합니다. 캐시된 트리에 대상이 없으면 목록을 한 번 갱신합니다. iPhone 음악 화면은 활성 대기열에서 임시 재생 행을 만들고 라이브러리는 변경하지 않습니다. 다음 릴리스는 펼쳐진 폴더 ID를 선택한 상위 경로로 제한하여 늦게 도착한 목록이 닫힌 가지를 다시 열지 않도록 합니다.',
  'Compact lists':
    '화면 근처의 행만 존재합니다. Android는 ListView를, 페이지는 가상 목록을 씁니다. 전환하면 그 자리에서 행 높이만 바뀌므로 그림을 다시 불러오지 않습니다. 포커스가 있는 행이나 처음 보이는 행은 제자리를 지킵니다. Android에서 간단히 보기는 파일 이름 위아래에 각각 4 dp의 여백을 둡니다. 컴퓨터에서는 가상 목록이 파일마다 64 px을 배정하고 검색창에는 76 px을 유지합니다.',
  Queue:
    '홈 버튼은 음악 막대의 대기열 버튼을 누르므로 대기열을 여는 길은 하나입니다. 목록은 화면 근처의 행만 그리며 노래 100,000곡으로 테스트했습니다. 닫으면 포커스가 누른 버튼으로 돌아갑니다.',
  'Play next and Add to queue':
    '추가한 노래마다 표시와 고유 식별자가 있어 같은 노래가 대기열에 두 번 있을 수 있습니다. 다음에 추가한 노래는 현재 노래 뒤에 이어진 표시된 묶음의 끝에 들어갑니다. 셔플은 표시가 없는 노래만 옮깁니다. 플레이어 항목은 그대로여서 재생이 다시 시작되지 않습니다.',
  'List item context menus':
    'Android와 webOS/데스크톱 공용 페이지는 현재 재생 항목이 아니라 선택한 행의 식별 정보를 기준으로 작업 메뉴를 구성합니다. 재생, 속성, 지원되는 경로 복사, 대기열 및 즐겨찾기 작업은 해당 행에 연결됩니다. 선택한 파일을 Explorer 또는 Finder에 표시하는 네이티브 서비스는 데스크톱에서만 사용합니다.',
  Resume: '플레이어가 선택한 파일의 저장된 재생 위치를 찾습니다.',
  ...playback.ko,
  'Subtitles and audio':
    'libVLC가 내장 트랙과 폴더 안의 자막 파일을 나열합니다. 텍스트 자막은 UTF-8로 읽고 안 되면 Windows-1251로 읽습니다.',
  Controls:
    '플레이어는 libVLC의 건너뛰기와 속도를 조절하고, 대기열 모듈은 재생 순서, 셔플, 반복을 관리합니다. 전용 오디오북 플레이어는 라벨이 있는 ±5/10/30초 이동, 별도의 이전/다음 챕터 버튼, 이전/다음 책 동작을 제공합니다. 챕터나 책을 바꿀 때는 확인이 필요하고 시간 이동은 즉시 실행됩니다. Android는 이동을 현재 챕터 안으로 제한하고 전체 책 진행률 막대를 읽기 전용으로 표시합니다. webOS/데스크톱도 같은 챕터/책 탐색을 사용합니다. Android는 음악 셔플, 반복, 오디오 속도를 SharedPreferences에 저장하며, 오디오북 대기열은 저장된 음악 모드를 덮어쓰지 않고 셔플과 반복을 일시적으로 끕니다. iOS는 셔플, 반복, 책 속도를 UserDefaults에 저장하고 webOS와 데스크톱은 모드, 속도, 로컬 볼륨을 localStorage에 저장합니다. 플레이어 로컬 볼륨은 시스템 볼륨과 별도로 관리됩니다.',
  Updates:
    '시작할 때 APK가 GitHub의 최신 릴리스를 읽고 새 APK를 내려받습니다. 그다음 Android 설치 프로그램이 확인을 묻습니다.',
  Ads: 'AdMob은 Google 동의 양식 뒤에 휴대폰에 배너를 보여 줍니다. 광고 제거나 Pro를 사면 검사 하나가 배너를 숨기고, TV에는 광고가 없습니다.',
  Languages:
    'Android 문자열 리소스가 9개 언어를 담습니다. AppCompat 언어 API가 설정의 선택이나 기기 언어를 적용합니다.',
  'Touch on a phone':
    '영상 위의 제스처 층이 탭과 드래그를 건너뛰기, 탐색, 밝기, 음량으로 바꿉니다. TV 리모컨은 이 층을 거치지 않습니다.',
  'Panel buttons':
    '고른 버튼 묶음은 기기의 플레이어 설정에 남습니다. 플레이어는 그 묶음으로 버튼 줄을 만들고 libVLC가 화면 비율을 바꿉니다. Android는 저장된 버튼 선택을 기준으로, webOS와 데스크톱의 공유 페이지는 도구 모음에 배치된 컨트롤을 기준으로 메뉴를 필터링합니다. 메뉴는 버튼에 고정되며 뒤쪽의 컨트롤을 실행하지 않고 닫힙니다. 영화 컨트롤이 숨겨져 있을 때 리모컨의 확인 버튼이나 Enter 키를 누르면 일시 정지하거나 재생을 재개합니다. 화면의 뒤로 버튼은 일시 정지 중 컨트롤에 표시됩니다. 화면 또는 리모컨의 뒤로 버튼을 누르면 목록으로 돌아갑니다.',
  'Sponsor skip':
    '플레이어는 파일 속 SponsorBlock 챕터를 읽거나 영상 ID의 해시로 SponsorBlock API에 묻습니다. 그다음 libVLC가 각 구간을 건너뜁니다.',
  'Phone speaker':
    '내장 스피커를 고르는 무음 오디오 트랙이 libVLC 소리도 함께 끌고 갑니다. 1초마다 하는 검사가 소리 없는 블루투스를 스피커로 되돌립니다.',
  Look: '코드로 만든 단순한 Android Views가 색, 글꼴, 포커스 알약을 함께 씁니다. Lumière 로고에서는 재생 기호를 통과한 흰빛이 앱 아이콘의 여러 색으로 갈라집니다.',
  'Music library':
    'WorkManager 작업이 폴더를 하나씩 돌며 libVLC로 태그를 읽습니다. 노래는 기기의 SQLite에 들어가고 Android 백업에서 빠집니다.',
  'Music player':
    'Media3 세션이 libVLC로 노래를 영상 없이 재생합니다. 알림과 잠금 화면 조작을 그리고 플레이어 바는 화면마다 이를 따릅니다. Android는 오디오 포커스와 녹음 메타데이터를 결합하며 음성이나 앱 식별 정보는 수집하지 않습니다. 공유 호출어 감지기와 같은 16 kHz 모노 형식의 음성 인식은 오디오 포커스에 의존합니다.',
  'MusicBrainz and YouTube':
    'MusicBrainz가 노래, 아티스트, 앨범 이름을 줍니다. yt-dlp는 Chaquopy를 통해 Python에서 돌며 YouTube에서 소리를 가져옵니다. GitHub APK 전용입니다.',
  Audiobooks:
    '스캔은 OPF 메타데이터, 태그, 폴더 이름을 기준으로 오디오 파일을 책으로 묶습니다. Android 전용 BookScreen과 webOS/데스크톱 공용 책 플레이어는 표지, 챕터 목록, 전체 진행률을 보여 줍니다. 내장 챕터 표시가 있으면 사용하고, 없으면 각 오디오 파일을 챕터로 취급합니다. 챕터 타임라인은 현재 챕터 안에서만 이동할 수 있고, 전체 책 진행률 표시는 읽기 전용입니다. 이전/다음 챕터나 책으로 이동할 때 확인하며 저장된 위치에서 재개합니다. Android와 Google TV에서는 뒤늦게 감지된 챕터 표시로 재생을 다시 시작하지 않고 목록을 갱신합니다. Android, Google TV, webOS, 데스크톱에서 현재 챕터 행이 하나뿐이면 해당 행을 선택해도 책의 처음으로 돌아가지 않습니다. Android, Google TV, LG webOS 및 데스크톱에서는 오디오북을 열면 저자 목록이 표시됩니다. 모든 책에는 저자를 알 수 없는 책도 포함됩니다.',
  'Video library':
    '스캔은 영상마다 경로만 SQLite에 저장합니다. 파서가 이름에서 시리즈, 시즌, 회차를 읽고 Wikidata가 다른 이름을 더합니다. 휴대폰은 smbj로 SMB를 통해 LG TV가 NAS의 영화 옆에 두는 영화 정보 파일을 읽고 씁니다.',
  'Find tabs':
    '플레이어 바가 아티스트와 제목이 담긴 Android 링크를 Guitar Upscale에 보냅니다. Android가 그 앱을 찾을 때만 버튼이 보입니다.',
  'Google Play build':
    '두 번째 빌드 유형은 자체 업데이트, 넓은 파일 접근, 온라인 모듈을 뺍니다. 업데이트는 Google Play가 맡습니다.',
  'Voice commands':
    'sherpa-onnx가 휴대폰에서 Hey Lumi를 듣고 Android 음성 인식이 명령을 받습니다. 매처가 노래, 책, 영상을 찾고 음성 합성이 답합니다.',
  'Online music':
    '온라인 모듈이 Chaquopy의 Python에서 yt-dlp를 실행합니다. MusicBrainz가 노래 이름을, YouTube가 소리를 주며 64비트 휴대폰의 GitHub APK에만 있습니다.',
  'Lumiere Pro':
    'Google Play Billing이 Pro 상품 하나를 팔고 앱은 시작할 때마다 Google Play에 묻습니다. 앱 안의 검사 하나가 음성 기능을 열고 배너를 숨깁니다.',
  'LG Magic Remote voice controls':
    '플레이어는 검색창에서 음성으로 입력한 텍스트를 읽고 곡이 바뀌면 대기 중인 요청을 취소합니다.',
  'Desktop voice controls':
    '동의하면 브라우저가 음성을 텍스트로 변환합니다. 기본 프레임만 마이크에 접근할 수 있습니다.',
  'LG webOS app':
    'TypeScript 웹 페이지가 TV 내장 플레이어로 재생해요. 같은 webOS 패키지의 Node 서비스가 USB 메모리와 NAS를 WebDAV로 읽고 파일을 페이지로 보내요.',
  'Optional library setup and NAS finder':
    'NasFind는 TV의 /24 네트워크 전체에서 445 포트를 확인하고 NetBIOS로 각 이름을 묻습니다. 로그인 후 libVLC가 공유 폴더를 나열하고, 라이브러리 폴더는 폴더마다 종류를 SharedPreferences에 저장합니다.',
  'Windows and Mac app':
    'Electron이 webOS 페이지와 Node 서비스를 그대로 실행합니다. 페이지는 자체 lumiere:// 출처에서 열리고, 서비스는 USB 대신 홈 폴더와 드라이브를 나열합니다.',
  'Windows notification area':
    'Windows 데스크톱 앱은 창을 닫은 뒤에도 재생을 유지합니다. 알림 영역 아이콘으로 재생을 전환하고 메뉴에서 창을 다시 열거나 앱을 종료할 수 있습니다.',
  'iPhone app':
    'iOS 17 이상 클라이언트는 SwiftUI와 AVFoundation으로 구현한 네이티브 앱입니다. 보안 범위 폴더 북마크를 사용하고 로컬 재생 위치를 저장하며 잠금 화면 오디오, 현지화된 음성 명령과 선택 기능인 Hey Lumi를 지원합니다.',
  'Continue Watching':
    '저장한 재생 위치에서 기록을 가져옵니다. Android Views와 webOS 및 데스크톱의 공용 화면은 디자인 시스템의 아코디언을 사용합니다. 가장 최근 그룹이 먼저 열리고, 유형을 선택하면 단일 목록으로 표시됩니다.',
  'Film look':
    '그레인 레이어는 영상 위에 그려 디코더에 부담을 주지 않으므로 HDR과 하드웨어 디코딩이 그대로 유지됩니다. Android 12 이상에서는 영화의 프레임 레이트를 Surface.setFrameRate에 넘깁니다.',
  'Caught songs':
    'GitHub APK의 리시버가 SongCatcher가 보낸 것인지 확인한 뒤 노래를 liked-songs.db에 저장합니다. 폴더에 있는 노래는 그 파일을 가리키고, 다른 노래는 YouTube 주소를 저장합니다.',
  'Titles of films, series and books':
    '영화 조회가 Wikidata에서 러시아어와 영어 제목, 연도를 가져옵니다. 앱마다 함수 하나가 줄을 만듭니다. Android는 Titles.label, webOS는 titleLine입니다.',
  'Library scan':
    '라이브러리의 각 폴더는 단계를 가진 작업입니다. 함수 하나가 작업들로 끝난 비율과 남은 시간을 계산합니다. Android는 ScanProgress.kt, webOS는 scan-progress.ts이며 테스트는 같습니다. 폴더는 기기별로 묶고 3개 그룹을 동시에 실행합니다. 선택한 폴더와 하위 폴더를 읽습니다. 읽기에 실패하면 저장된 항목을 유지합니다.',
  'Play all and Shuffle all on a folder':
    'Android의 FolderPlay.kt와 webOS의 folder-play.ts가 폴더와 그 안의 각 폴더를 트리 순서대로 깊이 우선으로 훑습니다. 노래는 음악 대기열로, 동영상은 동영상 대기열로 가며 무작위 재생은 먼저 설정합니다.',
  'Breadcrumbs and one level up or down':
    'Android의 CrumbTrail.kt와 webOS의 crumbs.ts가 보여 줄 경로 항목을 고릅니다. 4개까지는 모두, 그보다 많으면 첫 항목, 줄임표, 마지막 두 항목입니다. 각 화면은 한 단계 위로 갈 때 포커스할 행을 기억합니다.',
  'Lumiere as the default player':
    'Android의 OpenActivity가 동영상과 음악 파일을 받아 읽기 권한을 플레이어에 넘깁니다. 데스크톱에서는 설치 프로그램이 형식을 등록하고, 페이지가 /luna/opened에서 파일을 한 번 받아 그 폴더에서 재생합니다. Android에서는 앨범이나 아티스트 목록에서 선택한 곡까지 스크롤합니다. 라이브러리에 없는 곡은 기기에서 해당 폴더를 표시합니다. 파일 탐색기나 Finder에서 열면 항상 기기에서 해당 폴더를 표시합니다.',
  'Four home destinations and a content filter':
    '홈 메뉴와 미디어 유형 필터는 별개의 상태입니다. 기기 폴더 탐색은 일치하는 파일과 상위 폴더를 유지하고 모두 재생 및 셔플에도 필터를 적용합니다. 이동 위치와 미디어 유형 선택기는 테두리가 있는 독립 컨트롤이며 8단위 간격을 둡니다. 포커스는 선택 상태와 구분됩니다. 영화, 시리즈, 만화, 음악, 오디오북은 화면에 표시되는 이름을 기준으로 오름차순 정렬됩니다. 라이브러리마다 정렬 방향을 따로 저장합니다.',
  'Filter this list':
    'Android는 목록 어댑터에서, webOS와 데스크톱의 공용 페이지는 행 자체에서 표시 문구를 읽습니다. 둘 다 입력한 단어가 모두 들어 있는 행만 남기며 대소문자는 구분하지 않습니다. 검사는 짧은 묶음으로 나뉘어 긴 목록에서도 조작이 끊기지 않습니다. 결과를 선택하면 원래 행의 동작이 실행됩니다. 모든 라이브러리 검색은 별도 기능이며 로컬 색인을 읽습니다.',
  'Headset seeking':
    '블루투스 및 시스템의 다음/이전 명령은 음악에서 한 번 누를 때마다 곡을 바꾸고 오디오북과 영화에서는 재생 위치를 이동합니다. 빨리 감기와 되감기는 항상 탐색합니다. 공통 탐색 정책은 수신한 방향 명령을 짧거나 가속된 간격으로 변환하고 버튼을 놓으면 반복을 중지하며 고정 간격을 설정에 저장합니다. ‘더 많은 작업’에서 자동, 5초, 10초 또는 30초를 바로 선택할 수 있습니다.',
};

export default features;
