import type { Arch } from '../../types';

const design: Arch['design'] = {
  scale: [
    'Android 휴대폰과 Google TV용 APK 하나이고, 설치마다 한 사람입니다. 라이브러리는 기기에서 색인합니다.',
    '영상 스캔은 이름만 읽고 태그는 읽지 않아서, 큰 공유 폴더도 파일을 하나씩 열지 않고 색인합니다.',
    'ABI는 armeabi-v7a와 arm64-v8a 두 가지만 내보내서 libVLC가 든 APK를 작게 유지합니다.',
  ],
  data: [
    '기기의 SQLite는 positions.db, library.db, books.db, book-places.db, videos.db입니다.',
    'positions.db는 NAS 로그인을 뺀 URI를 키로 쓰고, USB 파일은 이름과 크기도 키로 씁니다.',
    'Android 백업은 재생 위치와 책 위치를 담고, nas.xml과 NAS 로그인이 든 데이터베이스는 뺍니다.',
  ],
  interfaces: [
    'libVLC는 file://, content://, smb:// 소스를 읽습니다. Media3 MediaSessionService가 알림, 잠금 화면, 블루투스 버튼을 맡습니다.',
    '음성은 기기의 SpeechRecognizer를 쓰고, sherpa-onnx가 호출어 Hey Lumi를 잡습니다. Guitar Upscale은 Android VIEW 링크로 열립니다.',
    '온라인 모듈은 MusicBrainz와 Wikidata, yt-dlp를 거친 YouTube를 부르며, GitHub APK에만 있습니다.',
  ],
  reliability: [
    '플레이어는 5초마다, 일시정지, 정지, 종료할 때 위치를 저장하므로 충돌해도 몇 초만 잃습니다.',
    'ScanWorker는 WorkManager에서 새 폴더, 앱 시작, 매일 Wi-Fi 연결 때 돌고, 조회는 작업 스레드 하나에서 천천히 진행됩니다.',
    '아무것도 재생하지 않는 블루투스 기기가 있으면 소리를 스피커로 돌려보냅니다.',
  ],
  security: [
    '계정도 자체 서버도 없습니다. 이름과 태그는 기기에 남습니다.',
    '비밀번호가 든 NAS 목록은 nas.xml에 있고, Android 백업에서 빠집니다.',
    'SponsorBlock에는 YouTube id 해시의 앞부분만 갑니다. 호출어 마이크는 포그라운드 서비스로 돕니다.',
  ],
  performance: [
    'libVLC가 각 파일을 직접 재생하고 오디오용으로 Media3 플레이어가 감싸므로, 엔진 하나가 영상과 음악을 맡습니다.',
    'LoudnessGate는 큰 소리 프레임과 그 직전 0.5초만 키워드 모델에 넘기며, 조용한 방에서는 건너뜁니다.',
    '표지는 필요한 크기로 캐시와 함께 디코딩하고, 단어 색인은 각 단어를 한 번만 그 책 목록과 함께 둡니다.',
  ],
  operations: [
    'main에 푸시하면 Checks와 Release가 나란히 시작됩니다. Checks가 통과하면 Release가 APK에 서명해 게시합니다.',
    '각 빌드 러너가 Gradle 상태를 보관해 Gradle은 바뀐 부분만 다시 빌드합니다. 릴리스 목록은 최신 3개를 남깁니다.',
    'APK는 실행할 때 GitHub Releases에서 업데이트합니다. Play 번들에는 업데이터와 온라인 모듈을 넣지 않습니다.',
  ],
  tradeoffs: [
    'Expo 대신 기본 View로 만든 네이티브 Kotlin을 골랐습니다. 플레이어가 리모컨 키와 포커스로 움직이는 libVLC 뷰이기 때문입니다.',
    'Media3 ExoPlayer 대신 수정하지 않은 libVLC를 골라 MKV 트랙, SMB 탐색, Windows-1251 자막을 얻었고, 대가는 LGPL 고지와 큰 APK입니다.',
    '별도 라이브러리 대신 libVLC로 SMB를 처리해 의존성을 늘리지 않았지만, NAS 목록에는 파일 크기가 없습니다.',
    '앱마다 구독하는 대신 Pro 한 번 구매로 두어, 확인 하나인 Entitled.pro()가 모든 화면을 제어합니다.',
  ],
};

export default design;
