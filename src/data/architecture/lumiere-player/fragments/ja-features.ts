import type { Arch } from '../../types';

const features: Arch['features'] = {
  'Direct folder browsing and playback':
    'USB のフォルダは Android のファイルシステムで開き、SMB 共有は libVLC が一覧にします。保存した NAS の一覧は端末に残り、Android のバックアップに入りません。 ツリーの更新では、展開したフォルダーの ID とフォーカスを Android の設定または webOS・デスクトップのローカルストレージに別々のスナップショットとして保存します。その枝だけを復元し、再生に伴う古い展開要求を無視します。 キャッシュされたツリーに対象がない場合、一覧を一度更新します。iPhone の音楽画面は現在のキューから一時的な再生中の行を作成し、ライブラリは変更しません。',
  'List item context menus':
    'Android と webOS／デスクトップ共通ページは、再生中の項目ではなく選択された行の識別情報から操作メニューを構成します。再生、プロパティ、対応しているパスのコピー、キュー、お気に入りの操作はその行に結び付きます。選択したファイルを Explorer または Finder に表示するネイティブサービスを使うのはデスクトップ版だけです。',
  Resume:
    'プレーヤーは 5 秒ごとと終了時に再生位置を SQLite に保存します。ファイル一覧は同じ表を読み、各ファイルの下にバーを出します。',
  'Subtitles and audio':
    'libVLC が埋め込みトラックとフォルダ内の字幕ファイルを一覧にします。テキスト字幕は UTF-8 で読み、だめなら Windows-1251 で読みます。',
  Controls:
    'プレーヤーは libVLC のシークと速度を操作し、キューのモジュールが再生順、シャッフル、リピートを管理します。専用オーディオブックプレーヤーには、±5/10/30秒のラベル付きシーク、前/次の章ボタン、前/次の本の操作があります。章や本の切替には確認が必要で、時間ジャンプは即時です。Androidではシークを現在の章内に制限し、本全体の進捗バーは読み取り専用です。webOS/デスクトップでも同じ章・本ナビゲーションを使用します。Androidは音楽のシャッフル、リピート、音声速度を SharedPreferences に保存し、オーディオブックのキューでは保存済みの音楽設定を上書きせずシャッフルとリピートを一時的にオフにします。iOSはシャッフル、リピート、ブックの速度を UserDefaults に保存し、webOSとデスクトップはモード、速度、ローカル音量を localStorage に保存します。プレーヤーのローカル音量はシステム音量とは別です。',
  Updates:
    '起動時に APK が GitHub の最新リリースを読み、新しい APK をダウンロードします。その後 Android のインストーラーが確認を求めます。',
  Ads: 'AdMob は Google の同意フォームのあと、スマホにバナーを出します。広告削除か Pro の購入で 1 つのチェックがバナーを隠し、TV には広告が出ません。',
  Languages: 'Android の文字列リソースが 9 言語を持ちます。AppCompat の言語 API が設定での選択か端末の言語を使います。',
  'Touch on a phone':
    '動画の上のジェスチャー層が、タップとドラッグをスキップ、シーク、明るさ、音量に変えます。TV のリモコンはこの層を通りません。',
  'Panel buttons':
    '選んだボタンの組は端末のプレーヤー設定に残ります。プレーヤーはその組からボタンの列を作り、libVLC が画面の比率を変えます。 Android は保存されたボタン選択を、webOS とデスクトップの共通ページはツールバーに配置された操作を基にメニューを絞り込みます。メニューは起点のボタンに隣接し、背後の操作を実行せずに閉じます。 映画の操作ボタンが非表示のとき、リモコンの決定ボタンまたは Enter キーで一時停止や再開ができます。画面の「戻る」ボタンは一時停止中の操作パネルに表示されます。画面のボタンかリモコンの戻るボタンで一覧に戻れます。',
  'Sponsor skip':
    'プレーヤーはファイル内の SponsorBlock チャプターを読むか、動画 ID のハッシュで SponsorBlock API に聞きます。その後 libVLC が各区間を飛ばします。',
  'Phone speaker':
    '内蔵スピーカーを選ぶ無音のオーディオトラックが、libVLC の音も連れていきます。毎秒のチェックで、音の出ない Bluetooth をスピーカーに戻します。',
  Look: 'コードで組んだシンプルな Android Views が、色、文字、フォーカスのピルを共有します。ロゴは Instrument Serif です。',
  'Music library':
    'WorkManager のジョブが各フォルダを回り、libVLC でタグを読みます。曲は端末の SQLite に入り、Android のバックアップには入りません。',
  'Music player':
    'Media3 のセッションが libVLC で曲を映像なしで再生します。通知とロック画面の操作を描き、プレーヤーバーは各画面でそれに従います。 Android はオーディオフォーカスと録音のメタデータを組み合わせ、音声やアプリの識別情報は取得しません。共有ウェイクワード検出器と同じ 16 kHz モノラル形式の音声認識はオーディオフォーカスに依存します。',
  'MusicBrainz and YouTube':
    'MusicBrainz が曲、アーティスト、アルバムの名前を出します。yt-dlp は Chaquopy 経由の Python で動き、YouTube から音を取ります。GitHub 版 APK のみです。',
  Audiobooks:
    'スキャンは OPF メタデータ、タグ、フォルダー名から音声ファイルを本にまとめます。Android の BookScreen と webOS/デスクトップ共通プレーヤーは、カバー、章一覧、全体の進捗を表示します。埋め込み章マーカーがあれば使用し、なければ各音声ファイルを1章として扱います。章のタイムラインは現在の章内だけでシークでき、本全体の進捗表示は読み取り専用です。前/次の章や本への切替は確認後に行い、保存位置から再開します。 Android と Google TV では、遅れて検出された章マーカーで再生を再開し直すことなく一覧を更新します。Android、Google TV、webOS、デスクトップでは、現在の章が1行だけ表示されている場合、その行を選んでも本の先頭に戻りません。',
  'Video library':
    'スキャンは各動画のパスだけを SQLite に保存します。パーサーが名前から番組、シーズン、話数を読み、Wikidata が別名を加えます。スマホは smbj を使い SMB で、LG テレビが NAS の映画の横に置く映画情報ファイルを読み書きします。',
  'Find tabs':
    'プレーヤーバーがアーティストと曲名入りの Android リンクを Guitar Upscale に送ります。Android がそのアプリを見つけたときだけボタンが出ます。',
  'Google Play build':
    '2 つ目のビルドタイプは自動更新、ファイルへの広いアクセス、オンラインモジュールを外します。更新は Google Play が行います。',
  'Voice commands':
    'sherpa-onnx がスマホで Hey Lumi を聞き、Android の音声認識がコマンドを受けます。照合で曲、本、動画を探し、音声合成が答えます。',
  'Online music':
    'オンラインモジュールが Chaquopy の Python で yt-dlp を動かします。MusicBrainz が曲名を出し、YouTube が音を出します。64 ビットのスマホの GitHub APK だけです。',
  'Lumiere Pro':
    'Google Play Billing が Pro を 1 つ売り、アプリは起動のたびに Google Play に聞きます。アプリ内の 1 つのチェックが音声機能を開き、バナーを隠します。',
  'LG webOS app':
    'TypeScript の Web ページがテレビ内蔵のプレーヤーで再生します。同じ webOS パッケージの Node サービスが USB メモリと NAS を WebDAV で一覧にし、ファイルをページに送ります。',
  'Optional library setup and NAS finder':
    'NasFind はテレビの /24 ネットワーク全体で 445 番ポートを確認し、NetBIOS で各機器の名前を尋ねます。ログイン後は libVLC が共有フォルダーを一覧にし、ライブラリのフォルダーは各フォルダーの種類を SharedPreferences に保存します。',
  'Windows and Mac app':
    'Electron が webOS のページと Node サービスをそのまま動かします。ページは独自の lumiere:// オリジンから読み込まれ、サービスは USB メモリの代わりにホームフォルダーとドライブを一覧にします。',
  'Windows notification area':
    'Windows デスクトップアプリは、ウィンドウを閉じても再生を続けます。通知領域のアイコンで再生を切り替え、メニューからウィンドウを開くかアプリを終了できます。',
  'iPhone app':
    'iOS 17 以降のクライアントは SwiftUI と AVFoundation によるネイティブ実装です。セキュリティスコープ付きフォルダーのブックマークを使い、ローカルの再生位置を保存し、ロック画面での音声再生と各言語の音声コマンド、任意で有効にできる Hey Lumi に対応します。',
  'Continue Watching':
    '両方のアプリが保存した再生位置から行を作り、新しい順に最大 20 行並べます。95% に達した位置は視聴済みとし、視聴済みのエピソードは次の話に置き換えます。',
  'Film look':
    '粒子のレイヤーは映像の上に描くのでデコーダーに負荷をかけず、HDR とハードウェアデコードはそのままです。Android 12 以降では映画のフレームレートを Surface.setFrameRate に渡します。',
  'Caught songs':
    'GitHub 版 APK のレシーバーが SongCatcher からの送信だと確かめ、曲を liked-songs.db に保存します。フォルダーにある曲はそのファイルを指し、ほかの曲は YouTube のアドレスを持ちます。',
  'Titles of films, series and books':
    '映画の検索が Wikidata からロシア語と英語のタイトルと年を取ります。各アプリの 1 つの関数が行を組み立てます。Android は Titles.label、webOS は titleLine です。',
  'Library scan':
    'ライブラリの各フォルダーは、フェーズを持つジョブです。1 つの関数がジョブから完了した割合と残り時間を計算します。Android では ScanProgress.kt、webOS では scan-progress.ts で、テストは同じです。フォルダーはデバイスごとにまとめ、3 グループを同時に実行します。',
  'Play all and Shuffle all on a folder':
    'Android の FolderPlay.kt と webOS の folder-play.ts が、フォルダーとその中の各フォルダーをツリーの順に深さ優先でたどります。曲は音楽のキューへ、動画は動画のキューへ送り、シャッフルは先に設定します。',
  'Breadcrumbs and one level up or down':
    'Android の CrumbTrail.kt と webOS の crumbs.ts が、表示するパンくずを選びます。4 個までは全部、それを超えると最初の 1 個、省略記号、最後の 2 個です。各画面は、1 階層上がるときにフォーカスする行を覚えています。',
  'Lumiere as the default player':
    'Android の OpenActivity が動画と音楽のファイルを受け取り、読み取り権限をプレーヤーに渡します。デスクトップではインストーラーが種類を登録し、ページが /luna/opened からファイルを一度受け取って、そのフォルダーから再生します。',
  'Four home destinations and a content filter':
    'ホームの選択とメディア種別フィルターは独立した状態です。フォルダ検索は一致するファイルと親フォルダを保持し、全曲再生とシャッフルにもフィルターを適用します。 移動先とメディア種別のセレクターは枠線付きの独立したコントロールで、8 単位の間隔を保ちます。フォーカスは選択状態と区別されます。',
  'Headset seeking':
    'Bluetooth やシステムの次へ・前へは、音楽では1回の操作で曲を切り替え、オーディオブックや映画では再生位置を移動します。早送り・巻き戻しは常にシークします。 共通のシーク規則で受信した方向操作を短い間隔または加速する間隔に変換し、操作を離すと繰り返しを停止して、固定間隔を設定に保存します。「その他の操作」で自動、5秒、10秒、30秒を直接選べます。',
};

export default features;
