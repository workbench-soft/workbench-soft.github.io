import type { Arch } from '../types';
import design from './fragments/ja-design';
import features from './fragments/ja-features';

const arch: Arch = {
  summary:
    'Farnear は 1 つの React の Web アプリで、Android 向けは Kotlin、iPhone 向けは Capacitor で包みます。Cloudflare 上の Rust の Worker がルームの封をしたメッセージを中継し、通話そのものは端末どうしで直接つながります。',
  parts: [
    { name: 'React と Vite', role: '各画面、ルームのページ、9 言語で事前に描画したホームページ。' },
    { name: 'WebRTC', role: '音声、映像、ボードのデータチャネルを、最大 4 台の端末の間で直接やりとりします。' },
    {
      name: 'Rust の Worker と Durable Object',
      role: 'ルームごとに 1 つのオブジェクトが封をしたメッセージを中継し、中継の設定を渡します。',
    },
    { name: 'TURN 中継', role: '2 つのネットワークの直接の経路が通らないとき、暗号化した映像と音声を運びます。' },
    { name: 'ボードのモジュール', role: '素の TypeScript が線、消した線、ファイル転送を React の外で持ちます。' },
    { name: 'Whisper と MediaPipe', role: '音声の文字起こしと映像の背景。どちらも端末上で動きます。' },
    { name: 'Kotlin のラッパー', role: '公開中のサイトを包む Android アプリ。AdMob、Play Billing、着信を持ちます。' },
    { name: 'Capacitor と Swift', role: '同じサイトを包む iPhone アプリ。StoreKit と共有シートを持ちます。' },
  ],
  flow: [
    'ルームのリンクが鍵を持ち、ページはその鍵で開きます。',
    'ページは WebSocket で Worker 上のルームに入ります。',
    '端末どうしが封をした接続の申し出と経路を Worker 経由で交わします。',
    'WebRTC が端末を直接、または中継を通してつなぎます。',
    '映像、音声、ボードの線、ファイルが端末の間を流れます。',
  ],
  links: [
    { to: 'Cloudflare', text: 'Worker、Durable Object、TURN 中継の 1 つが無料枠で動きます。' },
    {
      to: 'consdr',
      text: 'Android のラッパーは、Consdr の AdMob と Play Billing のコードを Kotlin に移したものです。',
    },
    { to: 'Google Play', text: 'Play Billing が広告の削除と Farnear Pro を売り、AdMob が Android の広告を出します。' },
    { to: 'app-updater', text: 'WBS Updater が、入っているバージョンと GitHub の最新リリースを比べます。' },
    { to: 'Hugging Face', text: '書記役の端末がここから Whisper の重みを 1 回ダウンロードします。' },
  ],
  design,
  features,
};

export default arch;
