import type { Arch } from '../../types';

const features: Arch['features'] = {
  'Install Farnear':
    '언어를 불러오기 전에 브라우저의 설치 이벤트를 보관합니다. 클릭하면 일회성 설치 확인 창을 열고, 매니페스트는 기존 홈 화면과 브라우저의 저장 데이터를 사용합니다.',
  'Calls through a link':
    '링크 끝에 방 열쇠가 있어서 Worker는 봉인된 메시지만 봅니다. 그다음 WebRTC가 최대 4대의 기기를 그물처럼 잇습니다.',
  'Recover a dropped call':
    '끊기면 한쪽이 ICE 재시작 제안을 최대 3번 보냅니다. 상대마다 대기열이 있어 오래된 응답이 이기지 못합니다.',
  'Return to a call':
    '브라우저가 열린 통화를 30분 동안 기억해서 링크가 스스로 다시 들어갑니다. 방마다 Web Lock이 있어 새 탭이 통화를 넘겨받습니다.',
  'Relay for blocked networks':
    'Worker가 소켓으로 브라우저마다 짧게 쓰는 TURN 설정을 줍니다. ICE는 먼저 직접 경로를 시도하고 안 되면 릴레이로 넘어갑니다.',
  'Share the call link':
    '초대 패널이 앱 언어로 Gmail, WhatsApp, Telegram용 초안을 만듭니다. 다른 앱은 시스템 공유 시트를 엽니다.',
  'Join with a room code':
    '코드는 방 키의 해시입니다. 방 안의 기기가 Nostr 로비에서 CPace 핸드셰이크로 응답하므로, 지켜보는 릴레이는 링크를 읽지 못합니다.',
  'Saved rooms':
    '방 링크는 이름과 함께 브라우저 저장소에 있고, 목록을 가진 서버는 없습니다. 같은 열쇠가 매번 같은 방을 엽니다.',
  Board:
    '순수 모듈이 선과 지운 선을 2개의 집합으로 갖고 WebRTC 데이터 채널로 보냅니다. 캔버스가 React 밖에서 그립니다.',
  'Share an image or video':
    '파일은 전용 데이터 채널로 나뉘어 사람마다 갑니다. 공유한 사람의 재생, 일시 정지, 이동은 제어 채널로 갑니다.',
  'Music on the board':
    '각 기기가 music-metadata로 비트레이트를 읽고, 디코딩한 파일의 열마다 FFT를 한 번 계산해요. 파일은 영상처럼 보드 파일 채널로 가고, 공유 플레이어는 영상 동기화를 써요.',
  Lessons:
    '방 주인의 기기가 잠금, 남은 시간, 확대 상태를 제어 채널로 보내요. 보드는 페이지마다 선을 따로 두고, 슬라이드는 IndexedDB에서 기다려요.',
  'Lesson tasks':
    '질문과 답은 제어 채널로 오가요. 학생 공책은 선생님만 받는 별도 보드이고, 끌어 옮긴 글자나 도장은 새 사본으로 전송돼요.',
  'Contacts and ringing':
    '전화 알림은 상대 기기용으로 봉인한 웹 푸시이며 Worker를 거쳐 갑니다. Android 앱은 Firebase 없이 Google Play 서비스로 받습니다.',
  'Ads and remove ads':
    'AdMob이 Android 배너와 통화 뒤 광고를 보입니다. Play Billing이 광고 제거를 팔고, 방 페이지는 광고 스크립트를 불러오지 않습니다.',
  'Farnear Pro':
    'Play Billing이 Android 앱에서 Pro를 팔고, 브라우저는 도구를 무료로 씁니다. Pro가 있는 기기는 봉인된 인사에 그 사실을 알리고, 방은 보드를 엽니다.',
  'Android app':
    'Kotlin WebView 래퍼가 실제 사이트를 불러오고 카메라와 마이크를 넘깁니다. CI가 APK마다 서명해 공개 GitHub 릴리스에 올립니다.',
  'iPhone app':
    'Capacitor가 실제 사이트를 불러오고, Kotlin 부품에 맞춘 Swift 부품이 StoreKit, AdMob, 공유 시트를 더합니다. 코드는 첫 빌드를 기다립니다.',
  Languages: 'i18next가 9개 카탈로그를 갖고, 고르면 화면마다 바로 바뀝니다. 고른 언어는 기기에 남습니다.',
  'App icon':
    '파비콘, 웹 아이콘, Android 런처 크기들은 SVG 하나에서 나옵니다. Android는 적응형 아이콘과 테마 아이콘도 받습니다.',
  'Call stage':
    '무대 모듈이 고정과 화면 공유를 보고 큰 타일과 띠를 고릅니다. 말하는 사람 링을 위해 기기마다 스스로 목소리를 잽니다.',
  'Share a screen':
    '연결마다 처음부터 빈 영상 자리를 두어서 화면 공유에 새 제안이 필요 없습니다. 보드는 그 위에 그립니다.',
  'Take a photo':
    'modern-screenshot이 보이는 통화를 영상과 보드까지 PNG로 담습니다. Android 앱은 다운로드에 저장하고, 서버로는 보내지 않습니다.',
  'Your name':
    '이름은 브라우저에 남고 봉인된 인사 메시지로 다른 사람에게 갑니다. 바꾼 이름은 다음 통화부터 보입니다.',
  'Video background':
    'MediaPipe가 기기에서 사람을 찾고, 캔버스가 흐림이나 그림 위에 그립니다. 그 캔버스 트랙이 나가기 전에 카메라를 대신합니다.',
  'Call transcript and summary':
    '기기 한 대가 브라우저에서 Whisper를 돌리고, 되면 WebGPU를 씁니다. 줄은 데이터 채널로 다른 사람에게 가서 IndexedDB에 남습니다. 요약은 Chrome 내장 요약 기능이 씁니다.',
  'Recover stalled media':
    '상태 점검이 3초마다 트랙별로 들어온 바이트와 프레임을 읽습니다. 15초 멈추면 ICE를 고치고, 그다음 그 쌍을 다시 만듭니다.',
  'Shared call titles':
    '제목은 버전 번호와 함께 봉인된 신호로 갑니다. 기기마다 가장 새 버전이 이기고, Worker는 제목을 읽을 수 없습니다.',
  'Shared documents on the board':
    'PDF.js가 PDF 페이지를, PowerPoint 렌더러가 슬라이드를 기기에서 그립니다. 페이지 넘기기와 제거는 제어 채널로 갑니다.',
  'Board text':
    '텍스트는 글자와 점 하나를 가진 보드 선이라 잉크처럼 동기화, 지우기, 되돌리기가 됩니다. 글자 높이는 보드 높이의 비율이라 어떤 확대에서도 제자리에 있습니다.',
  'Board stamps':
    '스탬프는 점 하나와 종류를 가진 보드 선이라 잉크처럼 동기화, 지우기, 되돌리기가 돼요. 크기는 보드 높이의 비율이에요.',
  'Board pages':
    '빈 보드는 페이지 동기화 id blank를 쓰고, 페이지 메시지마다 가장 높은 페이지가 담겨 늦게 온 사람도 페이지 수를 압니다. 선은 슬라이드처럼 자기 페이지를 기억해요.',
  Colouring:
    '그림은 Farnear를 위해 그린 닫힌 SVG 경로입니다. 페이지마다 그림과 영역마다 색이 제어 채널로 오가며, 마지막 기록이 이깁니다.',
  'Noughts and crosses':
    '수마다 번호가 붙어서, 차례가 아닌 수나 이미 찬 칸의 수는 모든 기기에서 버려집니다. 게임 상태는 채널을 연 상대에게 갑니다.',
  'YouTube together':
    'YouTube IFrame Player API는 누군가 링크를 공유할 때만 쿠키 없는 호스트에서 불러옵니다. 재생, 일시정지, 이동은 하나의 상태로 나가며 마지막 것이 이깁니다.',
  'Contacts and rooms':
    '연락처와 방은 브라우저의 저장 목록 하나를 함께 쓰고, 항목마다 종류가 있습니다. 연락처 이름은 기기에 남고 방 제목은 동기화됩니다.',
  'Search and share preview':
    'Vite 플러그인이 빌드할 때 홈페이지를 9개 언어로 각각 미리 렌더링합니다. 다른 플러그인이 사이트맵을 쓰고, 페이지마다 미리보기 태그가 붙습니다.',
  'Messages in a call':
    '한 줄씩 봉인해 방 신호로 보내며 영상 경로와는 따로 갑니다. 기기마다 IndexedDB에 남기고 다음 통화에서 빠진 줄을 주고받습니다.',
  'Reactions and raised hands':
    '각 반응은 방의 시그널링으로 봉인된 메시지로 가며, 1초에 최대 3개입니다. 든 손은 참가자 상태에 실려 명단이 5초마다 다시 보내므로 늦게 들어온 사람도 봅니다. 떠오름과 터지는 효과는 CSS 키프레임이 그립니다.',
  'Button hints':
    '공유 모듈 하나가 마우스를 올리거나 길게 누르면 말풍선을 보입니다. 길게 누르면 이름만 보이고 버튼은 눌리지 않습니다.',
  'Close Farnear and take back its permissions':
    '페이지가 통화와 전화 알림을 끝내고 Android 래퍼에 권한을 돌려주고 닫으라고 요청합니다. 브라우저에는 손으로 초기화하는 단계가 나옵니다.',
  'Recovering an invitation':
    '방 코드 검색은 취소 상태를 유지하고 늦게 도착한 응답을 무시합니다. 클립보드나 공유 작업이 실패하면 전체 초대 내용이 선택 가능한 텍스트 필드에 남습니다.',
};

export default features;
