import type { RunnerLocale } from './types';

export default {
  "meta": "Set up a Workbench Soft CI runner on Windows or macOS.",
  "member": "For active Workbench Soft organization members only",
  "title": "Your computer. Part of the build.",
  "intro": "Paste one command, sign in to GitHub, and the installer prepares and registers your computer.",
  "home": "Workbench Soft",
  "language": "Language",
  "steps": [
    [
      "Paste the command",
      "Use a trusted Windows or Mac computer. The installer downloads its tools."
    ],
    [
      "Sign in and connect",
      "GitHub verifies your membership and handles two-factor or SSO checks."
    ],
    [
      "Wait for Ready",
      "The setup checks the runner is online before it finishes."
    ]
  ],
  "terminal": [
    "Open Terminal",
    "Open PowerShell"
  ],
  "hardware": [
    "macOS 13.5+ · Intel or Apple Silicon · administrator",
    "Windows 10/11 · Intel or AMD 64-bit"
  ],
  "copy": [
    "Copy command",
    "Copying…",
    "Copied",
    "Copied. Paste the command into your terminal and press Enter.",
    "Clipboard unavailable. The command is selected; copy it with your keyboard."
  ],
  "source": "Read installer source",
  "health": [
    "Enrollment service",
    "Check again",
    "Checking enrollment availability…",
    "Enrollment is ready. Sign in with an active Workbench Soft membership.",
    "Owner setup is pending. Installation stops before downloading tools.",
    "Enrollment service could not be reached. Check again later. The installer checks before changing your computer."
  ],
  "notesTitle": "Before you start",
  "notes": [
    "Use a trusted computer with 20 GiB free on Mac or 35 GiB on Windows. The first setup downloads several gigabytes. Administrator approval may be required.",
    "Setup installs Git, GitHub CLI, mise, Node.js, Python, Rust, Java, native build tools and Android SDK. Each runner handles one job at a time."
  ],
  "faq": [
    [
      "Which computers are supported?",
      "Intel or Apple Silicon Macs on macOS 13.5+, and x64 Windows 10/11 PCs. Windows ARM is unsupported. Android emulators need virtualization; iOS jobs require a separately configured Xcode machine."
    ],
    [
      "Do I need a registration token?",
      "No token is copied manually. GitHub verifies active Workbench Soft organization membership. Passwords and two-factor codes remain with GitHub."
    ],
    [
      "What happens after setup?",
      "Windows starts the runner at boot. macOS runs it while the user is signed in. Keep the computer powered, connected and awake during jobs."
    ],
    [
      "Can I run setup again?",
      "Yes. Setup reuses installed tools and existing registration. If a download or login fails, the terminal explains what to do next."
    ]
  ],
  "owner": [
    "Organization owner: enable enrollment once",
    "The owner must enable the enrollment GitHub App before members can register runners. Setup checks this before downloading tools."
  ],
  "footer": [
    "Installer and documentation",
    "Back to Workbench Soft"
  ]
} satisfies RunnerLocale;
