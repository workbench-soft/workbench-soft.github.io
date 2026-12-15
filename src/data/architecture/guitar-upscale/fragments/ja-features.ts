import type { Arch } from '../../types';

const features: Arch['features'] = {
  Fretboard:
    'Konva が設定のスケールとチューニングから指板をキャンバスに描きます。タップは音をイベントバスに送り、smplr が鳴らします。',
  'Scale, tuning and capo':
    'スケールとチューニングはアプリ内の固定データです。選ぶと Redux に入り、指板と押さえ方が作り直されます。',
  Tuner:
    'pitchy ライブラリがブラウザの中でマイクから音の高さを読みます。アプリは開放弦からチューニングを推測し、Konva がメーターを描きます。',
  Chords: '最大 4 つの Web Worker が指板とカポに合う押さえ方を探します。パネルはコードの種類ごとに埋まっていきます。',
  Strumming: '押さえたコードボタンが Worker のクロックで選んだパターンを弾きます。自作のパターンはブラウザに残ります。',
  'Song list':
    '内蔵曲は Cloudflare KV の Guitar Pro ファイルで、ビルド時に JSON になります。自分の曲はブラウザに残り、リストは曲ごとのスケールを示します。',
  'Voice search':
    'ブラウザでは Speech API が言葉を聞き、Android アプリは端末の音声サービスを使います。その後アプリはリストの曲を再生するか曲サイトを検索します。',
  'Hey Guitar':
    'Android では KeepPad の sherpa-onnx キーワードモデルがオフラインで呼びかけを聞きます。ブラウザではページが開いている間だけブラウザの音声サービスが聞きます。',
  'MIDI recording':
    '録音器はイベントバスを聞いて各音をクロックの tick ごとに記録します。アプリ自身が鳴らした音には印があり、テイクから外れます。',
  Looper:
    '最大 8 チャンネルが Worker のクロックでイベントバスから録音します。ループは小節単位にそろい、拍を合わせて鳴ります。',
  Quantize: '設定の 1 つの長さがピアノロールのグリッドを決めます。録音器は入ってきた音をすぐそのグリッドに乗せます。',
  'Piano roll':
    'ピアノロールは共有の音のタイムラインをその場で編集し、トラックごとに元に戻せます。Konva が音を描き、ファイルに区切りがなければ worker が曲の構成を推測します。',
  'Tab view':
    'レイアウトのモジュールが 1 トラックの音を弦とフレットに置き換えます。Konva が小節を描き、共有の再生位置を追います。',
  'Chord sheet':
    'コードと歌詞のサイトはブラウザからの呼び出しを拒むので、Worker が歌詞を取ります。アプリはそのコードを曲のキーに移し、各行を曲の時間に合わせます。',
  'Song upload':
    '読み込み器が Guitar Pro と MIDI のファイルをブラウザで音にします。音声ファイルは名前で曲サイトを探すか、ONNX モデルが端末でコードを聞き取ります。',
  'Find a song online':
    'Cloudflare の Worker がブラウザからの呼び出しを拒む 4 つの曲サイトへ検索を中継します。アプリは Songsterr の曲を Guitar Pro ファイルに変えます。',
  'Chord and scale detection':
    'Web Worker のコード判定器がタップした音を押さえ方と照らし合わせます。スケール判定器はメインスレッドで動いてスケールを提案します。',
  'Instruments and sound':
    'smplr ライブラリが無料の音源セットから General MIDI の音を鳴らし、最初のタップで読み込みます。メロディとコードはそれぞれ別の楽器を持ちます。',
  Effects:
    '各楽器はたたみ込みリバーブとフィードバックディレイを持つ Web Audio のバスに入ります。スライダーは楽器を読み直さずにバスをその場で変えます。',
  'MIDI export':
    'midi-writer-js ライブラリが読み込んだ音を MIDI ファイルに書きます。Guitar Pro の書き出し器が同じ音を Guitar Pro ファイルに保存します。',
  'Guitar Upscale Pro':
    '各ビルドには各機能が入っています。Android アプリは端末の Google Play Billing が購入を伝えるまで Pro の機能を隠します。',
  'Install and offline':
    'Service worker がページ、コード、曲をオフライン用にキャッシュします。Android アプリは静的ビルドと音を APK の中に持ちます。',
  'iPhone app':
    'Capacitor が同じ静的ビルドを Swift プラグイン付きの iOS プロジェクトに詰めます。StoreKit が購入を扱い、AdMob はトラッキングの確認の後に広告を出します。',
  'Screen layout': 'React のコンポーネントが全画面の指板キャンバスの上に浮かびます。設定でコードを左か右に置けます。',
  'Play panel':
    'プレーヤーが Worker のクロックで音のタイムラインを進み、各音をバスに送ります。コードパネルは押さえ方探索の worker から押さえ方を受け取ります。 共通の React 音量コントロールはボタンに固定された MUI ポップオーバーを開き、スライダーとミュート操作が Redux の再生音量を更新します。',
  'Easy and Pro mode':
    'Easy の間はプレーヤーのフィルターがコードのイベントだけを残します。コードのない曲は最初から最後まで鳴ります。',
  'Song links':
    'メニューは曲名から各サイトの検索アドレスを作ります。サイトは新しいタブか Android のブラウザで開きます。',
  'Built-in songs admin':
    '管理ページと持ち主の端末が曲を Cloudflare KV に書き込みます。端末用のルートは開発者キーを確かめ、GitHub Actions でデプロイを始めます。',
  Settings:
    'Redux Toolkit が各設定を持ち、redux-persist がブラウザに保存します。エンジンは React の外で単純なコピーを読みます。',
  'Android updates':
    'GitHub 版は起動時と復帰時に GitHub Releases へ新しい APK を尋ねます。ネイティブプラグインがそれを取ってきてインストーラーを開きます。',
  Ads: 'AdMob がアプリにバナーと全画面広告を出します。Google Play での Remove ads の購入か端末の開発者キーで広告が消えます。',
  Languages:
    'i18next がアプリの文章を 10 のカタログに持ち、端末かブラウザの言語に従います。レッスンページは言語ごとに専用のパスで作られます。',
  'Recovering sound downloads':
    'サウンドの準備状態は読み込みエラーを保持し、再試行時にサンプルを読み込み直します。メッセージを閉じる操作は表示だけを変更し、進行中の要求を取り消しません。',
};

export default features;
