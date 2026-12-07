import type { Arch } from '../types';
import design from './fragments/ja-design';
import features from './fragments/ja-features';

const arch: Arch = {
  summary:
    'Next.js のアプリがブラウザと Cloudflare Workers で動きます。Capacitor が同じビルドを Android と iPhone のアプリに詰め、音のエンジンは端末の上で動きます。',
  parts: [
    { name: 'Next.js と React', role: '各機能を載せた 1 枚のページで、サーバーが一度描画した後はブラウザで動きます。' },
    { name: 'サウンドエンジン', role: 'React の外で動くプレーヤーと録音器で、RxJS のイベントバスでつながります。' },
    { name: 'Web Workers', role: '拍のクロック、押さえ方の探索、コード判定をメインスレッドの外で行います。' },
    { name: 'smplr と Web Audio', role: 'General MIDI のサンプル音源と、リバーブとディレイのバスです。' },
    { name: 'Redux Toolkit', role: '設定と画面の状態をブラウザに保存します。' },
    { name: 'Konva', role: '指板、ピアノロール、タブ譜のキャンバスです。' },
    { name: 'Capacitor', role: '静的ビルドをネイティブプラグインと一緒に Android と iPhone のアプリへ詰めます。' },
    {
      name: 'Cloudflare Workers と KV',
      role: 'OpenNext でサーバービルドを動かし、曲サイトを中継して内蔵曲を保管します。',
    },
  ],
  flow: [
    'タップ、コード、読み込んだ曲がイベントバスに音を流します。',
    'Web Worker のクロックが再生、ストローク、ルーパーを拍に合わせます。',
    'smplr ライブラリが各音をリバーブとディレイに通して鳴らします。',
    '録音器が各音を tick ごとに記録し、ピアノロールと MIDI に渡します。',
    '外部サイトの曲と歌詞は Cloudflare の Worker を通って届きます。',
  ],
  links: [
    { to: 'lumiere-player', text: 'Lumiere Player は再生中の曲をリンクで Guitar Upscale に開きます。' },
    { to: 'keeppad', text: 'Hey Guitar の呼びかけは KeepPad と同じ sherpa-onnx のキーワードモデルを使います。' },
    { to: 'Songsterr', text: 'Songsterr のタブ譜は Worker の中継を通って Guitar Pro ファイルになります。' },
    { to: 'Google Play', text: 'Google Play が Pro と Remove ads を売り、AdMob が広告を出します。' },
    { to: 'Cloudflare', text: 'Cloudflare Workers がサイトを動かし、KV が内蔵曲を保管します。' },
  ],
  design,
  features,
};

export default arch;
