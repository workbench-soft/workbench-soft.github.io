import type { WorkshopActionsText } from '../../../workshop-actions-copy.ts';

export default {
  poseRange: '位置または回転が対応範囲外です。',
  poseLimit: '部品はその方向にこれ以上動かせません。',
  newMissionLocal:
    'このローカルプロジェクトで新しいミッションを始めますか？現在の設計は置き換わります。以前のバージョンは復元できます。',
  newMissionShared: '新しいミッションを始めますか？全員の共有設計図が置き換わります。',
  pressChanged: '実行または操作の状態が変わりました。最新の状態を確認してください。',
  pressSent: '押下をサーバーに送信しました。',
  pressNotSent: '押下を送信できませんでした。',
  builder: 'ビルダー {id}',
  emptyFavorites: 'お気に入りはまだありません。「すべての部品」を選び、星でお気に入りに追加してください。',
  emptyRecent: '最近使った部品はまだありません。「すべての部品」を選び、部品を選択してください。',
  emptyMatch: '一致する部品がありません。絞り込みを変更してください。',
  pasteTooLarge: '選択テキストが大きすぎます。UTF-8 テキストで 128 KiB 以内にしてください。',
  pasteUnreadable: '貼り付けた内容は対応している Kinetic の選択範囲ではありません。',
  pasteChanged: '選択テキストが変わりました。貼り付ける前に確認してください。',
  pasteReading: 'クリップボードから選択範囲を読み込み中…',
  pasteCancelled: '選択範囲、工作室、または表示が変わったため貼り付けを取り消しました。もう一度お試しください。',
  pasteUnavailable:
    'クリップボードにアクセスできません。下に選択テキストを貼り付けてから「テキストを貼り付け」を選んでください。',
} satisfies WorkshopActionsText;
