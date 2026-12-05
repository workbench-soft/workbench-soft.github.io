import type { RunnerLocale } from './types';

export default {
  "meta": "在 Windows 或 macOS 上设置 Workbench Soft CI 运行器。",
  "member": "仅限 Workbench Soft 组织的有效成员",
  "title": "让你的电脑参与构建。",
  "intro": "粘贴一条命令并登录 GitHub。安装程序会配置电脑并注册运行器。",
  "home": "Workbench Soft",
  "language": "语言",
  "steps": [
    [
      "粘贴命令",
      "使用可信任的 Windows 或 Mac 电脑，安装程序会下载所需工具。"
    ],
    [
      "登录并连接",
      "GitHub 会验证组织成员身份，并完成双重验证或单点登录。"
    ],
    [
      "等待就绪",
      "安装结束前会确认运行器已上线。"
    ]
  ],
  "terminal": [
    "打开终端",
    "打开 PowerShell"
  ],
  "hardware": [
    "macOS 13.5+ · Intel 或 Apple Silicon · 管理员权限",
    "Windows 10/11 · Intel 或 AMD x64"
  ],
  "copy": [
    "复制命令",
    "正在复制…",
    "已复制",
    "命令已复制。粘贴到终端并按 Enter。",
    "无法访问剪贴板。命令已选中，请使用键盘复制。"
  ],
  "source": "查看安装程序源代码",
  "health": [
    "注册服务",
    "重新检查",
    "正在检查注册服务…",
    "可以注册。请使用有效的 Workbench Soft 成员账户登录。",
    "组织所有者尚未完成设置。工具下载前会停止安装。",
    "无法连接注册服务。请稍后重试。安装程序也会在修改电脑前检查。"
  ],
  "notesTitle": "开始之前",
  "notes": [
    "请使用可信任的电脑。Mac 至少需要 20 GiB、Windows 至少需要 35 GiB 可用空间。首次安装需下载数 GB 文件，可能需要管理员授权。",
    "安装程序将安装 Git、GitHub CLI、mise、Node.js、Python、Rust、Java、原生构建工具和 Android SDK。每台运行器一次只执行一项任务。"
  ],
  "faq": [
    [
      "支持哪些电脑？",
      "支持 macOS 13.5+ 的 Intel 或 Apple Silicon Mac，以及 Windows 10/11 x64。暂不支持 Windows ARM。Android 模拟器需要启用虚拟化；iOS 构建需要单独配置 Xcode 的 Mac。"
    ],
    [
      "需要注册令牌吗？",
      "无需手动复制令牌。GitHub 会验证有效的 Workbench Soft 成员身份，密码和双重验证代码由 GitHub 管理。"
    ],
    [
      "设置完成后会怎样？",
      "Windows 会在开机时启动运行器。macOS 则在用户登录期间运行。执行任务时请保持电脑开机、联网且不休眠。"
    ],
    [
      "可以再次运行安装程序吗？",
      "可以。它会复用已有工具和注册信息。下载或登录失败时，终端会提示下一步操作。"
    ]
  ],
  "owner": [
    "组织所有者：先启用注册服务",
    "成员注册之前，所有者需要配置用于注册的 GitHub App。安装程序在下载工具之前会检查这一设置。"
  ],
  "footer": [
    "安装程序及文档",
    "返回 Workbench Soft"
  ]
} satisfies RunnerLocale;
