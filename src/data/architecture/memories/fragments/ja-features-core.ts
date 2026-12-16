import type { Arch } from '../../types';

const core: Arch['features'] = {
  'Daily reminder':
    'expo-notifications が次の 7 日分の単発リマインダーを持ち、バックグラウンドのタスクがインデックスから予約します。その日に海外旅行があれば、その年が選ばれます。',
  Today:
    '日ごとの写真数の表を引き、この日付に写真がある年を探します。トリガーがこの表を保つので、ファイルの行は読みません。',
  Trips:
    'アプリが日ごとの集計から海外にいた連続した日を切り出します。旅行のリンクは初日から最終日までの写真を開きます。',
  Photos:
    'FlashList が画面上と 1 画面先のタイルを描きます。各タイルはスマホにキャッシュした小さな EXIF サムネイルを見せます。',
  'Filter by place':
    '場所の検索は日ごとの集計から国と場所を読みます。選んだ場所はギャラリーの各クエリの条件に加わります。',
  'Camera and drone shots':
    '同期のときに EXIF の機種名かファイル名で、スマホ、カメラ、ドローンを見分けます。インデックスがファイルごとに記録します。',
  'Tile size': 'ピンチの処理が 1 行のタイルを 1 から 6 枚に決めます。保存した 1 つの値が各グリッドに効きます。',
  'Send many photos at once':
    'アプリが選んだファイルを 3 件ずつキャッシュにコピーします。小さなネイティブモジュールがシステムの共有シートへ一度に渡します。',
  'Share an album by link':
    'アプリが WebDAV で NAS にアルバムファイルを書きます。NAS の Node サーバーが Tailscale Funnel 経由で表示し、プレビューは sharp が作ります。',
  'Memories in the browser':
    'NAS の Node サーバーがウェブ版を配信し、同じアドレスで WebDAV を中継します。Tailscale Serve が tailnet の中だけに限ります。',
  Organize:
    '各カードが 1 つの作業を動かします。カメラの整理、アップロード、空き容量づくりです。ファイルを動かす前に Rust のフォルダ規則がフォルダと名前を決めます。 Android では端末への書き込みを共通のキューで管理し、整理と転送が同じファイルを同時に変更しないようにします。カードには手順の進捗率または不定の進捗表示が出て、結果が残ります。',
  'Import from Google Photos':
    'Google フォトの Picker API は利用者が選んだものだけを見せます。アプリがカメラフォルダに落とし、アップロードが引き継ぎます。',
  'Sort picked photos on the NAS':
    'Rust のフォルダ規則がファイルごとに新しいフォルダと名前を決めます。WebDAV の MOVE で移し、スマホのインデックスもすぐ追いかけます。確認画面では変更前のパスを赤、変更後を緑で表示します。整理中は Organize の見出しに対象フォルダを表示します。',
  Viewer:
    'expo-image がキャッシュのサムネイルの上にフル画質の写真を出します。expo-video が範囲リクエストで NAS の動画を再生します。',
  'Connect to the NAS':
    'mDNS の検索で Wi-Fi 上の機器を並べ、プローブで WebDAV のポートを探します。ログインはスマホの安全な保存場所に残ります。',
  'Photos away from home':
    '起動時とネットワークが変わるたびに自宅のアドレスを試します。応答がなければアプリは Tailscale のアドレスに切り替えます。',
  'Sync progress':
    'バナーがスマホ上の同期の状態をそのまま読みます。NAS の部分はインデクサーが毎分書く状態ファイルから来ます。',
  'Mobile data':
    'モバイルデータでは NAS の各作業の前に 1 つの確認が入ります。保存した答えで作業を進めるか Wi-Fi を待つかが決まります。',
  'Index from the NAS':
    'NAS の Node コンテナが自分のディスクからヘッダーを読み、写真の横にインデックスファイルを書きます。スマホはそれを落とし、足りない行を加えます。',
  'Move the index to a new phone':
    'SQLite がインデックスの NAS 部分を 1 つのファイルにまとめ、共有シートに渡します。新しいスマホはそのファイルをつなぎ、行を取り込みます。',
  Language:
    'i18next が 9 つのカタログを持ち、expo-localization がスマホの言語を読みます。設定での選択が優先され、リマインダーを予約し直します。',
  Theme: '1 つのパレットが明るい色と暗い色の組を持ちます。画面はスマホか保存した選択に従うフックで読みます。',
  'Ads and remove ads':
    '同意の後、Google Mobile Ads が AdMob のバナーと全画面広告を出します。expo-iap が Google Play で広告の削除を販売します。',
};

export default core;
