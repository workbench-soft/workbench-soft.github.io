import type { Arch } from '../types';
import design from './fragments/ja-design';
import advanced from './fragments/ja-features-advanced';
import core from './fragments/ja-features-core';

const arch: Arch = {
  summary:
    'Android、iPhone、ブラウザ向けの Expo アプリが、自宅の NAS から WebDAV で写真を読み、自前の SQLite インデックスを持ちます。NAS 上の任意のコンテナが写真の索引作り、顔のグループ分け、アルバムリンクの配信を担います。',
  parts: [
    { name: 'Expo と React Native', role: 'Android アプリ、iPhone アプリ、ブラウザ版で 1 つのコードを共有します。' },
    { name: 'expo-sqlite', role: 'スマホ上のインデックスで、各ファイルの日付、場所、機器を持ちます。' },
    { name: 'WebDAV', role: '一覧、ヘッダーの読み取り、アップロード、移動に使う NAS との唯一の経路。' },
    {
      name: 'folder-rules クレート',
      role: '年、場所、日のフォルダを決める Rust の規則で、デスクトップの整理ツールと共有します。',
    },
    { name: 'places.db', role: 'アプリ内の GeoNames と OpenStreetMap のデータで、ネットなしで地名を付けます。' },
    { name: 'NAS の Node コンテナ', role: 'NAS 上の高速インデクサー、アルバムページ、ブラウザ版アプリ。' },
    { name: 'Rust の顔エンジン', role: 'NAS 上で tract により YuNet と SFace を動かし、顔を人ごとにまとめます。' },
    {
      name: 'Konva の写真エディター',
      role: 'Expo DOM コンポーネント内の 1 つのエディターで、Shuttrix とデスクトップと共有します。',
    },
  ],
  flow: [
    'バックグラウンドのタスクが数時間おきに NAS のフォルダを一覧します。',
    '新しいファイルはヘッダーだけを読み、日付と GPS を得ます。',
    'オフラインの地名データベースが場所を決め、SQLite が行を保存します。',
    'タスクが次の 7 日分のリマインダーを予約します。',
    '画面はインデックスを引き、NAS からフル画質の写真を読み込みます。',
  ],
  links: [
    {
      to: 'media-organizer',
      text: 'デスクトップの整理ツールは同じ Rust のフォルダ規則を使い、同じエディターを表示します。',
    },
    { to: 'shuttrix', text: 'このカメラは写真エディター、地名の検索、スポットの地図を共有します。' },
    { to: 'keeppad', text: 'Keeppad は Android のプロバイダー経由で、NAS 上の人の日記にメモを足します。' },
    { to: 'memories-demo-webdav', text: 'Google Play の審査はこのサンプル NAS にログインします。' },
    { to: 'Tailscale', text: '2 つ目のアドレスで外出先から NAS に届きます。Funnel がアルバムリンクを配信します。' },
  ],
  design,
  features: { ...core, ...advanced },
};

export default arch;
