import type { LocalBackupText } from '../../../local-backup-copy.ts';

export default {
  invalidAutosave: '自動保存が無効です',
  invalidAutosaveRoom: '自動保存のルームが無効です',
  loading: 'ローカル復元を読み込み中…',
  saved: 'ローカル復元コピーを保存しました。',
  none: 'ローカル復元コピーはまだありません。',
  failed: 'ローカル自動保存に失敗しました。オンラインのルームには影響しません。',
  invalidDesign: '設計が無効なため、ローカル復元は更新されていません。',
  autosaveName: '工作室の自動保存 {room}',
  tooLarge: '設計図ファイルが大きすぎます',
  invalidId: 'バックアップ ID が無効です',
  limit: 'バックアップの上限に達しました。先に古いバックアップを書き出して削除してください。',
  notReady: '工作室の準備ができていません',
  checkpointEditor: 'チェックポイントを保存するには編集者として接続してください。',
  checkpointName: 'チェックポイント · {title}',
  freeWorkshop: '自由工作室',
} satisfies LocalBackupText;
