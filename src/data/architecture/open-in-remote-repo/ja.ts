import type { Arch } from '../types';

const arch: Arch = {
  summary:
    'ローカルの git から各リンクを組み立てる VS Code 拡張です。ホストにはリクエストを送らず、リンクをブラウザーで開くかコピーします。',
  parts: [
    { name: 'VS Code API', role: '8 つのコマンドとメニューを登録し、設定と選択範囲を読みます。' },
    { name: 'git', role: 'リポジトリのルート、リモート URL、ブランチを返します。1 回の呼び出しは 10 秒までです。' },
    { name: 'リンクビルダー', role: 'リモートを各ホストのファイル、blame、履歴のリンクに変える素の TypeScript。' },
    {
      name: 'vscode.env',
      role: 'ローカルでもリモートのウィンドウでも、リンクをブラウザーで開くかクリップボードに入れます。',
    },
    { name: 'vscode.l10n', role: 'コマンド、設定、メッセージを 9 言語に訳します。' },
    { name: 'esbuild', role: 'コードを 1 ファイルにまとめ、拡張を速く読み込ませます。' },
    { name: 'GitHub Actions', role: 'チェックと並べて .vsix を作り、チェックが通ると公開します。' },
  ],
  flow: [
    '利用者がパレット、エディター、エクスプローラーからコマンドを実行します。',
    '拡張は git でファイルのリポジトリのルートを見つけます。',
    'git がリモート URL とファイルを含むブランチを返します。',
    'リンクビルダーが選択行付きでそのホスト向けの URL を書きます。',
    'VS Code がブラウザーで開くか、通知付きでコピーします。',
  ],
  links: [
    { to: 'GitHub', text: 'フォークと .vsix 付きのリリースを置きます。既定は GitHub のリンクです。' },
    { to: 'GitLab and Bitbucket', text: 'GitHub と並ぶリンク先で、API を呼ばずにリモート URL から組み立てます。' },
    { to: 'Visual Studio Marketplace', text: '拡張を掲載します。Checks が通るとリリースのワークフローが同じ .vsix を自動で公開します。' },
  ],
  design: {
    scale: [
      'VS Code のウィンドウごとに 1 人、クリックごとに 1 本のリンクなので、作業は 1 つのリポジトリへの数回の git 呼び出しです。',
      'ローカル、SSH、コンテナのウィンドウで動き、git の呼び出しは 10 秒で止まるので、遅いリモートがエディターを固めません。',
    ],
    data: [
      '拡張機能は状態を持ちません。各コマンドが設定、選択範囲、git を読んでリンクを作り、それらを忘れます。',
      'openInGitHub の設定とリモート URL が、ホスト、ブランチ、置き換えたアドレスを決めます。',
    ],
    interfaces: [
      'コマンドはパレット、エディターのメニュー、エクスプローラーのメニューから 8 個あり、どれも同じリンク実行部を呼びます。',
      'git は execFile 経由でリポジトリのルート、リモート URL、ブランチを返し、リンクビルダーがホストごとにファイル、blame、履歴の URL を書きます。',
      'vscode.env.openExternal がブラウザを開き、vscode.env.clipboard がコピーするので、どちらもリモートウィンドウで動きます。',
    ],
    reliability: [
      'ブランチの確認は、設定、リモートの HEAD、main、master の順に試し、次に現在のブランチか、HEAD が切り離されているときはそのコミットに戻ります。',
      'git が失敗すると git 自身のメッセージを表示し、git はターミナルでパスワードを求めません。',
    ],
    security: [
      '拡張機能はホストにリクエストを送らないので、GitHub、GitLab、Bitbucket にトークンもログインも要りません。',
      'git はシェルを通さず execFile で動くので、defaultRemote の設定がコマンドを実行することはできません。',
    ],
    performance: [
      'esbuild がソースを 1 つのファイルにまとめ、パッケージが小さくなり読み込みも速くなりました。',
      'git の呼び出しは execFile 経由の短いプロセスで 10 秒の制限があり、1 回のクリックのコストは小さなプロセス数個です。',
    ],
    operations: [
      'push のたびに Checks が lint、型チェック、ユニットテスト、ビルドを実行し、リリースのワークフローが横で .vsix をビルドします。',
      'Checks が通るとゲートスクリプトがビルドを公開し、Checks が失敗すると取り消します。その後、ワークフローが OIDC の Trusted Publishing を使って同じ .vsix を Marketplace に公開します。',
      'git と links の素の TypeScript は mise run test で Node 上で動き、VS Code のテストウィンドウが要るのはエディターとの接続部分だけです。',
    ],
    tradeoffs: [
      'ホストごとの REST API ではなくローカルの git からリンクを作るので、トークンもクリックごとのネットワーク呼び出しもありません。ファイルがホストにあるかはリンクでは確認できません。',
      'open パッケージではなく vscode.env.openExternal を選びました。open は users.$id.tsx のような名前を壊し、SSH ウィンドウでブラウザを開きませんでした。',
      '書き直さず既存の拡張機能をフォークし、ホストのリンクのコードとテストを残しました。新しい id なので、利用者は入れ直しになります。',
    ],
  },
  features: {
    'Open a file, blame or history link':
      'コマンドはエディターからファイルと選択行を、git からリモートを読みます。ホストのモジュールがリンクを書き、VS Code がブラウザーで開きます。',
    'Copy a link':
      '同じリンクが VS Code のクリップボードに入るので、リモートのウィンドウでも手元のクリップボードに届きます。通知に URL が出ます。',
    'Links from the Explorer':
      'エクスプローラーのメニューがファイルかフォルダーを同じコマンドに渡します。リンクに行のアンカーは付きません。',
    'Main or master first':
      'git は設定、リモートの HEAD、main、master の順にファイルを含むブランチを探します。見つからなければ今のブランチを使います。',
    'Hosts and mapped URLs':
      'ホストは設定かリモート URL から決まります。対応付けの設定が、リンクを書く前にリモート URL を差し替えます。',
    Languages:
      'vscode.l10n は VS Code の表示言語でカタログを選びます。コマンド名と設定は 9 つのパッケージカタログから来ます。',
  },
};

export default arch;
