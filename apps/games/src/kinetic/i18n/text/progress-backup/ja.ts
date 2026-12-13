import type { ProgressBackupText } from '../../../progress-backup-copy.ts';

export default {
  checking: '保存した進行状況を確認しています…',
  failed: '進行状況の操作に失敗しました。',
  roomRemains: '{message}ルームの進行状況はそのまま使えます。',
  interrupted: '中断したインポートを再試行できます。確定すると統合を完了します。',
  ready: '進行状況のバックアップを使えます。',
  recoveryUnavailable: '保存した進行状況を復元できません。端末のストレージを確認してから再試行してください。',
  importUnfinished:
    '進行状況のインポートが終わっていません。ストレージのエラーを解決してから再試行してください：{error}',
  storageUnavailable: 'ストレージを使えません',
  someRemain: 'ローカルの進行状況が一部残っている可能性があります。{error}',
  retryStorage: '端末のストレージを確認してから再試行してください。',
  noLocks:
    'このブラウザはタブ間で進行状況の削除を調整できません。ブラウザを更新して再試行してください。ブラウザ設定でサイトデータを消す前に、進行状況とプロジェクトを書き出してください。',
  invalidBackup: '対応していないか無効な進行状況のバックアップです',
  invalidCompletions: 'バックアップ内のクリア記録が無効です',
  invalidMissionVersion: 'バックアップ内のミッションのバージョンが無効です',
  duplicateResult: 'キャンペーンの結果が重複しています',
  tooLarge: '進行状況のバックアップが 5 MB を超えています',
  pendingImport: '別のファイルをインポートする前に、処理中のインポートを終えてください。',
  invalidMission: 'クリアしたミッションが無効です',
  invalidVersions: 'クリアのバージョンが無効です',
  invalidVersion: 'クリアのバージョンが無効です',
  duplicateVersion: 'クリアのバージョンが重複しています',
  mismatchedMission: 'クリアしたミッションが一致しません',
  invalidLegacy: '古いキャンペーン履歴が無効です',
} satisfies ProgressBackupText;
