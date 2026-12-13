import type { ReplayPlayerText } from './index.ts';

const ja: ReplayPlayerText = {
  launcher: {
    title: '実行のリプレイ',
    description: '一時停止中の実行を記録し、タイムラインを操作して、リプレイを保存または書き出せます。',
    capture: 'リプレイを記録',
    library: 'リプレイ一覧を開く',
    opening: 'リプレイスタジオを開いています…',
    ready: '現在の実行を記録できます。',
    reconnect: 'リプレイを記録する前に再接続してください。',
    unavailable: 'このルームではリプレイを記録できません。',
    pause: '現在の実行を記録するには、シミュレーションを一時停止してください。',
    run: 'リプレイを記録する前に、機械を実行するか 1 ステップ進めてください。',
    saving: 'シミュレーションの保存が終わるまでお待ちください。',
  },
  playback: {
    preview: '読み取り専用のリプレイプレビュー',
    canvas: 'リプレイの機械プレビュー',
    fit: '現在のフレームに合わせる',
    zoomIn: '拡大',
    zoomOut: '縮小',
    zoomInLabel: 'リプレイを拡大',
    zoomOutLabel: 'リプレイを縮小',
    help: 'ドラッグで移動。プレビューにフォーカス中：矢印キーで移動、+/− で拡大縮小、F で全体表示。タイムラインは矢印キー、Home、End に対応。',
    physics:
      '物理は毎秒 60 の固定ステップで再現されます。動きは毎秒 15 サンプルで補間され、信号は最後のサンプルの状態を保ちます。',
    position: 'リプレイの位置',
    play: 'プレビューを再生',
    pause: 'プレビューを一時停止',
    start: '先頭へ',
    previous: '−4 ステップ',
    next: '+4 ステップ',
    previousLabel: '−4 ステップ、前のサンプル',
    nextLabel: '+4 ステップ、次のサンプル',
    speed: '再生速度',
    timelineText: '{end} 秒中 {now} 秒',
    clockText: '{now} / {end} 秒 · ステップ {tick}',
  },
};
export default ja;
