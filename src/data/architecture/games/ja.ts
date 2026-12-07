import type { Arch } from '../types';
import design from './fragments/ja-design';
import features from './fragments/ja-features';

const arch: Arch = {
  summary:
    'Astro が静的なページを作り、Preact のアプリがブラウザで部屋を動かします。1 つの Cloudflare Worker がページを配り、部屋ごとに専用の Durable Object を割り当てます。',
  parts: [
    { name: 'Astro', role: 'トップ、ゲーム、案内のページを検索エンジン向けの静的な HTML にします。' },
    { name: 'Preact', role: 'ロビー、ゲーム、チャットを持つ部屋のアプリです。' },
    { name: 'Cloudflare Worker', role: 'ページを配り、部屋ごとの WebSocket を開きます。' },
    {
      name: 'Durable Objects',
      role: '部屋コードごとの 1 つのオブジェクトが状態を自分の SQLite に保ち、タイマーを動かします。',
    },
    { name: 'TypeScript のゲームルール', role: '部屋と 3 つのゲームの素朴なクラスで、Cloudflare なしでテストします。' },
    { name: '共有キャンバスモジュール', role: '絵を 800 × 600 のグリッド上の操作の並びとして持ちます。' },
    { name: 'Capacitor', role: '同じページを AdMob のバナー付きで Android と iOS のアプリに詰めます。' },
  ],
  flow: [
    'ホストが部屋を作ってリンクを送ります。',
    '各プレイヤーが部屋の Durable Object へ WebSocket をつなぎます。',
    '部屋がゲームのルールを動かし、各プレイヤーに状態を送ります。',
    '絵は小さな操作として 80 ミリ秒ごとに届きます。',
    'アラームが各ターンを終え、空いた部屋は 30 分後に消えます。',
  ],
  links: [
    { to: 'Cloudflare', text: 'Workers Free がページと部屋を動かします。' },
    { to: 'Google AdSense', text: 'AdSense がサイトにバナーを出します。' },
    { to: 'Google AdMob', text: 'AdMob が Android と iOS のアプリにバナーを出します。' },
  ],
  design,
  features,
};

export default arch;
