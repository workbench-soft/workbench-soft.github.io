import type { Arch } from '../types';
import design from './fragments/ja-design';
import features from './fragments/ja-features';

const arch: Arch = {
  summary:
    'Cloudflare 上の静的な Next.js サイトがカメラの地図を表示し、Capacitor が同じファイルを Android と iPhone のアプリに包みます。運転の機能は Kotlin と Swift のネイティブコードが担い、小さな Worker が 1 つ、共有された走行を保存します。',
  parts: [
    {
      name: 'カメラデータのビルド',
      role: 'CI の TypeScript スクリプトが毎晩、各州とニュージーランドのカメラ一覧を 1 つの JSON にまとめます。',
    },
    { name: 'OpenStreetMap', role: '各カメラの位置、道路の制限速度、スクールゾーンの時間帯別の制限です。' },
    { name: 'Next.js', role: '地図、サイトのページ、カメラ地点ごとのページを含む静的エクスポートです。' },
    {
      name: 'Leaflet と MapLibre',
      role: 'Leaflet がカメラと走行を描き、その下に MapLibre が OpenFreeMap のタイルを描きます。',
    },
    { name: 'Cloudflare Worker と KV', role: 'サイトを配信し、共有された走行を保存します。' },
    {
      name: 'Capacitor と Kotlin',
      role: 'Android の外枠で、速度、警告、走行、ルート、Hey Spot のネイティブサービスを持ちます。',
    },
    { name: 'Photon、Valhalla、TomTom', role: '場所の検索、曲がる案内付きのルート、その日の渋滞です。' },
    { name: 'Swift と StoreKit 2', role: '運転とルートのコードの iPhone 版と、App Store での購入です。' },
  ],
  flow: [
    '毎晩 CI のジョブが各州とニュージーランドのカメラ一覧を取得します。',
    'OpenStreetMap が各カメラの位置と道路の制限速度を加えます。',
    'Next.js がサイトを作り、Cloudflare がカメラのファイルと一緒に配信します。',
    'ブラウザが今の 1 分の制限を選び、地図を描きます。',
    'スマホではネイティブサービスが同じファイルを読み、前方のカメラを警告します。',
    '走行は、本人が共有するまでスマホに残ります。',
  ],
  links: [
    {
      to: 'keeppad',
      text: 'Hey Spot は keepPad と同じウェイクワードのモデルを使います。1 つのアプリが両方のフレーズのためにマイクを持ちます。',
    },
    { to: 'lumiere-player', text: 'Hey Lumi は同じウェイクワードのライブラリで Hey Spot とマイクを分け合います。' },
    {
      to: 'Google Maps',
      text: '開始を押すと、最適な順の立ち寄り先で Google Maps が開き、アプリは警告を続けます。',
    },
    {
      to: 'Google Play',
      text: 'Play Billing が広告の削除と SpotTheCam Pro を販売します。AdMob がアプリにバナーを出します。',
    },
    { to: 'GitHub Releases', text: 'リリースごとに APK がそこに置かれ、GitHub 版はそこから自分で更新します。' },
  ],
  design,
  features,
};

export default arch;
