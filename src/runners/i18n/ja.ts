import type { RunnerLocale } from './types';

export default {
  "meta": "Windows または macOS に Workbench Soft の CI ランナーを設定します。",
  "member": "Workbench Soft 組織の有効なメンバーのみ",
  "title": "あなたの PC もビルド環境に。",
  "intro": "コマンドを1つ実行し、GitHub にログイン。インストーラーが環境を準備してランナーを登録します。",
  "home": "Workbench Soft",
  "language": "言語",
  "steps": [
    [
      "コマンドを貼り付ける",
      "信頼できる Windows または Mac を使用してください。必要なツールをダウンロードします。"
    ],
    [
      "ログインして接続",
      "GitHub がメンバー資格を確認し、二段階認証や SSO に対応します。"
    ],
    [
      "準備完了を待つ",
      "終了前にランナーのオンライン状態を確認します。"
    ]
  ],
  "terminal": [
    "ターミナルを開く",
    "PowerShell を開く"
  ],
  "hardware": [
    "macOS 13.5+ · Intel / Apple Silicon · 管理者権限",
    "Windows 10/11 · Intel / AMD x64"
  ],
  "copy": [
    "コマンドをコピー",
    "コピー中…",
    "コピー済み",
    "コピーしました。ターミナルに貼り付けて Enter を押してください。",
    "クリップボードを利用できません。コマンドを選択したので、キーボードでコピーしてください。"
  ],
  "source": "インストーラーのソースコード",
  "health": [
    "登録サービス",
    "再確認",
    "登録状況を確認中…",
    "登録可能です。Workbench Soft の有効なメンバーアカウントでログインしてください。",
    "オーナーの設定が未完了です。ツールをダウンロードする前に停止します。",
    "登録サービスに接続できません。後で再試行してください。変更前にインストーラーも確認します。"
  ],
  "notesTitle": "開始する前に",
  "notes": [
    "信頼できる PC を使い、Mac は 20 GiB、Windows は 35 GiB 以上の空き容量を用意してください。初回は数 GB をダウンロードします。管理者の承認が必要な場合があります。",
    "Git、GitHub CLI、mise、Node.js、Python、Rust、Java、ビルドツール、Android SDK をインストールします。ランナーは同時に1ジョブを実行します。"
  ],
  "faq": [
    [
      "対応する PC は？",
      "macOS 13.5+ の Intel / Apple Silicon Mac、および Windows 10/11 x64 に対応します。Windows ARM は非対応です。Android エミュレーターには仮想化が、iOS ビルドには別途 Xcode の設定が必要です。"
    ],
    [
      "登録トークンは必要ですか？",
      "手動でコピーする必要はありません。GitHub が Workbench Soft の有効なメンバー資格を確認します。パスワードと認証コードは GitHub で扱います。"
    ],
    [
      "設定後はどうなりますか？",
      "Windows では起動時、macOS ではユーザーのログイン中にランナーが動きます。ジョブ実行中は電源とネット接続を維持してください。"
    ],
    [
      "再度実行できますか？",
      "はい。既存のツールと登録を再利用します。失敗した場合はターミナルに対処法が表示されます。"
    ]
  ],
  "owner": [
    "組織オーナー：登録を一度有効にする",
    "メンバーが登録する前に、オーナーが GitHub App を設定してください。ツールのダウンロード前に確認します。"
  ],
  "footer": [
    "インストーラーとドキュメント",
    "Workbench Soft に戻る"
  ]
} satisfies RunnerLocale;
