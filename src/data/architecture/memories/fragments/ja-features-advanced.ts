import type { Arch } from '../../types';

const advanced: Arch['features'] = {
  'Memories Pro':
    'expo-iap が Google Play と App Store で販売します。1 つのモジュールが、鍵の付いた機能を開く前に購入を確かめます。スマホのカウンターがその月の無料検索 5 回を保存し、人物の一覧は写真が最も多い 3 人を無料にします。',
  'Desktop sorter':
    'Rust のバックエンドを持つ Tauri アプリがパソコンのフォルダを整理します。スマホと同じフォルダ規則のクレートを使います。',
  Archive: '月の一覧はトリガーが保つ日ごとの写真数を読みます。タップするとその月のファイルを撮影時刻で引きます。',
  'Trip list and places map':
    '旅行の一覧は、日ごとの集計から海外旅行と国内のドライブ旅行をまとめます。WebView の Leaflet が小さなマスごとの写真数で地図を描きます。 海外旅行は、日程が重なっていても国ごとに別のカードに表示されます。',
  People:
    'NAS の Rust エンジンが YuNet と SFace で顔をまとめます。スマホは結果を落とし、名前と統合を NAS に書き戻します。 NAS は動画から抽出したフレームを調べ、顔グループとの類似度も公開します。アプリは複数の修正をまとめて WebDAV で保存します。 確信度の上限を調整し、長押しで範囲を選択でき、スクロールバーで長いリストの任意の位置に移動できます。',
  'Journal about a person':
    '人物ごとに NAS 上の JSON ファイルがあり、If-Match で書き込むので二つのアプリから記録を追加できます。選んだ写真や動画はその横にアップロードされ、その日の写真は顔のグループから選ばれます。Cloudflare Worker が Google ドキュメントの記録を書き直し、アプリでの変更を送り返します。',
  'Search by what a photo shows':
    'NAS の顔エンジンが各写真を CLIP にもかけ、362 のラベルから合うものを残します。スマホはそれを落とし、顔や場所と組み合わせます。',
  'Event folders in any file browser':
    'NAS の Node コンテナが毎晩フォルダ名のタグを読み、そこへのシンボリックリンクを作ります。Samba がリンクをたどるので、SMB クライアントには普通のフォルダに見えます。',
  'Indexing progress page':
    '顔エンジンとインデクサーが NAS に状態ファイルを書きます。Node サーバーがそれをサーバー送信イベントで動くページにします。',
  'Albums about a person':
    'アルバムファイルがその人、生年月日、メモを持ちます。NAS のアルバムサーバーが写真を年齢の 1 年ごとに並べます。',
  'Turn a photo':
    '顔エンジンが各写真を 90 度、180 度、270 度に回して試します。スマホが EXIF の向きを設定し、確認の後に NAS のファイルを差し替えます。',
  'Edit a photo':
    'Konva が Expo DOM コンポーネントの中でエディターを動かします。「コピーを保存」は JPEG をスマホと NAS に書き、「保存」はバイトを比べてからファイルを置き換えます。',
  'Draw a new picture':
    '同じ Konva のエディターが白紙で開きます。保存するとアップロードの規則でスマホと NAS に絵を書きます。',
  'Photos on the phone':
    'Kotlin のローカル Expo モジュールが、一度の許可でカメラフォルダを読みます。そのファイルは NAS のファイルと同じインデックスに入ります。',
  Settings:
    '小さな値は expo-sqlite のキーバリュー保存にあり、起動時に読みます。NAS のパスワードは安全な保存場所にあります。',
  'Duplicates on the NAS':
    'インデックスは NAS のファイルを撮影時刻とサイズでまとめます。オプションの NAS インデクサーは SHA-256 で内容を確認します。インデクサーが利用できないときは WebDAV でファイルのバイトを比べます。',
  Updates:
    '共有の更新パッケージが最新の GitHub リリースを読み、Android のインストーラーを開きます。Google Play 版はこれを空の代替に差し替えます。',
  'Light, blur and fonts':
    'Konva のフィルターが色のスライダーを当て、次に楕円か帯の周りをぼかします。各キャプションは自分のフォントの種類を保ちます。',
  'On the iPhone':
    'iOS 用のファイルが Android のモジュールを写真ライブラリ、URLSession、App Store の版に差し替えます。フォルダ規則は Swift 経由で Rust の XCFramework として動きます。',
  'Keep selected phone copies during cleanup':
    '確認済みパスの選択状態を NAS プレビューと分離します。確定時は選択されたパスのみ既存の最終検証と安全な削除処理に渡します。',
  'Recover public album media':
    'ブラウザーは現在のメディア要求を追跡し、閉じる際に元のフォーカスを復元します。古い応答は無視し、再試行とダウンロードは明示的な操作です。',
};

export default advanced;
