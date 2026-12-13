import type { ArrangeText } from '../../../arrange-copy.ts';

export default {
  changed: '選択範囲または工作室が変わりました。確認してから並べ直してください。',
  sent: '選択範囲の配置を送信しました。',
  notSent: '配置を送信できませんでした。選択範囲を確認してもう一度お試しください。',
  moveCancelled: '選択範囲を並べる前に移動をキャンセルしました。',
  reconnect: '部品を並べるには再接続してください。',
  waitRun: 'シミュレーション操作の保存を待ってから部品を並べてください。',
  resetRun: 'シミュレーションをリセットしてから部品を並べてください。',
  viewOnly: '閲覧のみのメンバーは部品を並べられません。',
  select: '並べる編集可能な部品を選択してください。',
  unsupported: 'このルームでは配置ツールを使えません。再接続して対応を確認してください。',
  unavailable: 'この選択範囲は並べられません。',
  waitEdit: '編集の保存を待ってから部品を並べてください。',
  left: '左端',
  center: '水平方向の中央',
  right: '右端',
  top: '上端',
  middle: '垂直方向の中央',
  bottom: '下端',
} satisfies ArrangeText;
