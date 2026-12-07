import type { Arch } from '../types';
import design from './fragments/ja-design';
import features from './fragments/ja-features';

const arch: Arch = {
  summary:
    'Android スマホと Google TV 向けの 1 つの Kotlin アプリが、スマホや USB メモリ、SMB 共有のファイルを libVLC で再生します。ライブラリと再生位置は端末の SQLite に残り、GitHub の APK はオンライン音楽も加えます。',
  parts: [
    { name: 'Kotlin と Android Views', role: 'リモコンとタッチ用の画面で、スマホと TV で同じアプリです。' },
    { name: 'libVLC', role: '動画と音楽を再生し、タグを読み、SMB 共有を一覧にします。' },
    { name: 'SQLite', role: '再生位置、音楽と本と動画のライブラリ、本ごとの位置を持ちます。' },
    { name: 'Media3', role: '通知、ロック画面の操作、Bluetooth ボタンを持つ音楽セッションです。' },
    { name: 'WorkManager', role: '音楽、本、動画のフォルダをバックグラウンドでスキャンします。' },
    { name: 'sherpa-onnx', role: 'スマホで Hey Lumi を聞き取るキーワード検出器です。' },
    {
      name: 'Chaquopy と yt-dlp',
      role: 'MusicBrainz の名前と YouTube の音を使うオンラインモジュールで、GitHub の APK だけに入ります。',
    },
    { name: 'Google Play Billing と AdMob', role: 'Pro と広告削除の購入、スマホのバナーです。' },
  ],
  flow: [
    'ユーザーがスマホのフォルダ、USB メモリ、SMB 共有を追加します。',
    'バックグラウンドのスキャンが名前とタグを端末の SQLite に書きます。',
    'ホーム画面がファイル、曲、本、動画を一覧にします。',
    'タップ、リモコンのキー、音声コマンドで再生するものを選びます。',
    'libVLC が再生し、アプリは再生中に位置を保存します。',
  ],
  links: [
    { to: 'guitar-upscale', text: 'タブを探すは Android のリンクで、再生中の曲を Guitar Upscale で開きます。' },
    { to: 'spotthecam', text: 'Hey Lumi は Hey Spot とマイクを分け合うので、両方のフレーズが同時に使えます。' },
    { to: 'keeppad', text: 'Hey Lumi は Hey Keep と同じキーワードモデルを使い、マイクも分け合います。' },
    { to: 'GitHub', text: 'APK とその更新は GitHub のリリースから届きます。' },
    { to: 'Google Play', text: 'Play 版、その更新、Pro と広告削除の購入です。' },
  ],
  design,
  features,
};

export default arch;
