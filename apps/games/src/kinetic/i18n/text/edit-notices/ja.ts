import type { EditNoticesText } from '../../../edit-notices-copy.ts';

export default {
  moveUnavailable: 'このルームではグループ移動を使えません。再接続してからもう一度お試しください。',
  historyUnavailable: 'このルームでは元に戻す・やり直しを使えません。再接続してからもう一度お試しください。',
  groupUnavailable: 'このルームではグループ編集を使えません。再接続してからもう一度お試しください。',
  groupActionsUnavailable: 'このルームではグループの複製と削除を使えません。再接続してからもう一度お試しください。',
  fitted: '最小ズームでシーンを中央に表示しました。遠くの部品は表示を動かして確認してください。',
  outside: '選択範囲全体が工作室に収まる必要があります。表示か元の部品を動かしてもう一度お試しください。',
  noFit: '使える部品、接続ルール、またはシーンの上限により、選択範囲全体を追加できません。',
  notQueued: '選択範囲の変更をキューに追加できませんでした。同期を待ってもう一度お試しください。',
} satisfies EditNoticesText;
