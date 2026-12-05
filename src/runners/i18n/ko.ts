import type { RunnerLocale } from './types';

export default {
  "meta": "Windows 또는 macOS에 Workbench Soft CI 러너 설정",
  "member": "Workbench Soft 조직의 활성 멤버 전용",
  "title": "내 컴퓨터도 빌드 환경으로.",
  "intro": "명령어 하나를 입력하고 GitHub에 로그인하세요. 설치 프로그램이 도구를 준비하고 러너를 등록합니다.",
  "home": "Workbench Soft",
  "language": "언어",
  "steps": [
    [
      "명령어 붙여넣기",
      "신뢰할 수 있는 Windows 또는 Mac에서 실행하세요. 필요한 도구를 내려받습니다."
    ],
    [
      "로그인하고 연결",
      "GitHub가 조직 멤버십을 확인하고 2단계 인증 또는 SSO를 처리합니다."
    ],
    [
      "준비 완료 대기",
      "설치를 마치기 전에 러너가 온라인인지 확인합니다."
    ]
  ],
  "terminal": [
    "터미널 열기",
    "PowerShell 열기"
  ],
  "hardware": [
    "macOS 13.5+ · Intel / Apple Silicon · 관리자 권한",
    "Windows 10/11 · Intel / AMD x64"
  ],
  "copy": [
    "명령어 복사",
    "복사 중…",
    "복사됨",
    "복사했습니다. 터미널에 붙여넣고 Enter를 누르세요.",
    "클립보드를 사용할 수 없습니다. 명령어를 선택했으니 키보드로 복사하세요."
  ],
  "source": "설치 프로그램 소스 보기",
  "health": [
    "등록 서비스",
    "다시 확인",
    "등록 가능 여부 확인 중…",
    "등록 가능합니다. 활성 Workbench Soft 멤버 계정으로 로그인하세요.",
    "조직 소유자의 설정이 필요합니다. 도구를 내려받기 전에 중단됩니다.",
    "서비스에 연결할 수 없습니다. 나중에 다시 시도하세요. 설치 프로그램도 변경 전에 확인합니다."
  ],
  "notesTitle": "시작하기 전에",
  "notes": [
    "신뢰할 수 있는 컴퓨터를 사용하세요. Mac에는 20 GiB, Windows에는 35 GiB 이상의 여유 공간이 필요합니다. 첫 설치는 수 GB를 내려받으며 관리자 승인이 필요할 수 있습니다.",
    "Git, GitHub CLI, mise, Node.js, Python, Rust, Java, 빌드 도구와 Android SDK를 설치합니다. 러너 한 대는 한 번에 작업 하나를 실행합니다."
  ],
  "faq": [
    [
      "어떤 컴퓨터를 지원하나요?",
      "macOS 13.5+ Intel / Apple Silicon Mac과 Windows 10/11 x64를 지원합니다. Windows ARM은 지원하지 않습니다. Android 에뮬레이터에는 가상화가 필요하고 iOS 빌드에는 Xcode가 설정된 Mac이 필요합니다."
    ],
    [
      "등록 토큰이 필요한가요?",
      "직접 복사할 필요가 없습니다. GitHub가 활성 Workbench Soft 조직 멤버십을 확인하며 비밀번호와 인증 코드는 GitHub에서 처리합니다."
    ],
    [
      "설치 후에는 어떻게 되나요?",
      "Windows는 부팅할 때 러너를 시작합니다. macOS는 로그인 중에 실행합니다. 작업 중에는 컴퓨터 전원과 연결을 유지하세요."
    ],
    [
      "설치를 다시 실행할 수 있나요?",
      "네. 기존 도구와 등록을 재사용합니다. 실패하면 터미널에 다음 단계가 표시됩니다."
    ]
  ],
  "owner": [
    "조직 소유자: 등록 한 번 활성화",
    "멤버가 등록하기 전에 조직 소유자가 GitHub App을 설정해야 합니다. 설치 프로그램은 도구 다운로드 전에 확인합니다."
  ],
  "footer": [
    "설치 프로그램 및 문서",
    "Workbench Soft로 돌아가기"
  ]
} satisfies RunnerLocale;
